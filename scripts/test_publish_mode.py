#!/usr/bin/env python3
"""Tests for scripts/publish_mode.py: python3 scripts/test_publish_mode.py (make construct-test)."""
import json
import os
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import publish_mode as p


def run(cwd, *args):
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True, check=True).stdout.strip()


def put(directory, path, text):
    target = os.path.join(directory, path)
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with open(target, 'w') as fh:
        fh.write(text)


def repo():
    """A repository with one commit on main and a half-finished change in the working copy and index."""
    d = tempfile.mkdtemp(prefix='publish-repo-')
    run(d, 'git', 'init', '-q', '-b', 'main')
    run(d, 'git', 'config', 'user.email', 't@example.org')
    run(d, 'git', 'config', 'user.name', 'T')
    put(d, 'src.txt', 'source\n')
    run(d, 'git', 'add', '.')
    run(d, 'git', 'commit', '-q', '-m', 'first')
    put(d, 'src.txt', 'source, edited\n')          # unstaged change
    put(d, 'staged.txt', 'staged\n')
    run(d, 'git', 'add', 'staged.txt')                                        # staged change
    return d


def tree(files, dirty=False):
    d = tempfile.mkdtemp(prefix='publish-tree-')
    info = {'mode': 'website', 'kit': 'website', 'construction_version': 1, 'source_commit': 'a' * 40, 'source_dirty': dirty}
    for path, text in {**files, 'CONSTRUCTION.json': json.dumps(info)}.items():
        put(d, path, text)
    return d


class Publish(unittest.TestCase):
    def setUp(self):
        self.repo = repo()

    def apply(self, t, branch='website', expect='none', **kw):
        return p.apply(self.repo, t, branch, expect, **kw)

    def test_the_preview_writes_nothing_and_says_what_to_pass_back(self):
        t = tree({'index.md': 'hi', 'a/b.md': 'b'})
        plan = p.plan(self.repo, t, 'website')
        self.assertEqual((plan['head'], plan['changes']['A']), (None, 3))
        self.assertIsNone(p.branch_head(self.repo, 'website'))
        self.assertEqual(p.main(['--repo', self.repo, '--tree', t, '--branch', 'website']), 0)
        self.assertIsNone(p.branch_head(self.repo, 'website'))

    def test_apply_needs_the_head_the_preview_showed(self):
        t = tree({'index.md': 'hi'})
        self.assertEqual(p.main(['--repo', self.repo, '--tree', t, '--branch', 'website', '--apply']), 1)
        with self.assertRaisesRegex(p.Refused, 'is at nothing, not abc'):
            self.apply(t, expect='abc')
        self.assertIsNone(p.branch_head(self.repo, 'website'))

    def test_publishing_commits_exactly_the_tree_and_leaves_the_checkout_alone(self):
        before = (run(self.repo, 'git', 'rev-parse', 'HEAD'), run(self.repo, 'git', 'status', '--porcelain'),
                  run(self.repo, 'git', 'branch', '--show-current'))
        t = tree({'index.md': 'hi', '.gitignore': 'ignored.txt\n', 'ignored.txt': 'still published'})
        commit = self.apply(t)
        self.assertEqual(p.branch_head(self.repo, 'website'), commit)
        files = run(self.repo, 'git', 'ls-tree', '-r', '--name-only', commit).split('\n')
        self.assertEqual(sorted(files), ['.gitignore', 'CONSTRUCTION.json', 'ignored.txt', 'index.md'])
        after = (run(self.repo, 'git', 'rev-parse', 'HEAD'), run(self.repo, 'git', 'status', '--porcelain'),
                 run(self.repo, 'git', 'branch', '--show-current'))
        self.assertEqual(before, after)
        self.assertIn('Source commit: ' + 'a' * 40, run(self.repo, 'git', 'log', '-1', '--format=%B', commit))

    def test_the_same_tree_again_is_a_no_op(self):
        t = tree({'index.md': 'hi'})
        first = self.apply(t)
        self.assertIsNone(self.apply(t, expect=first))
        self.assertEqual(p.branch_head(self.repo, 'website'), first)

    def test_a_changed_tree_is_a_new_commit_on_top_and_counts_add_change_remove(self):
        first = self.apply(tree({'keep.md': '1', 'edit.md': '1', 'drop.md': '1'}))
        t = tree({'keep.md': '1', 'edit.md': '2', 'new.md': '1'})
        plan = p.plan(self.repo, t, 'website')
        self.assertEqual(plan['changes'], {'A': 1, 'M': 1, 'D': 1})
        second = self.apply(t, expect=first)
        self.assertEqual(run(self.repo, 'git', 'rev-parse', second + '^'), first)
        self.assertNotIn('drop.md', run(self.repo, 'git', 'ls-tree', '-r', '--name-only', second))

    def test_a_branch_that_moved_since_the_preview_is_refused(self):
        first = self.apply(tree({'a.md': '1'}))
        self.apply(tree({'a.md': '2'}), expect=first)
        with self.assertRaisesRegex(p.Refused, 'run the preview again'):
            self.apply(tree({'a.md': '3'}), expect=first)

    def test_a_branch_that_moves_during_the_publish_itself_is_not_overwritten(self):
        first = self.apply(tree({'a.md': '1'}))
        other = self.apply(tree({'a.md': 'someone else'}), expect=first)         # what a concurrent run would write
        run(self.repo, 'git', 'update-ref', 'refs/heads/website', first)          # put the branch back to the old head
        real_plan = p.plan

        def plan_then_move(*args):
            answer = real_plan(*args)                                             # read the head ...
            run(self.repo, 'git', 'update-ref', 'refs/heads/website', other)      # ... which then moves before the write
            return answer
        p.plan = plan_then_move
        try:
            with self.assertRaisesRegex(p.Refused, 'moved while publishing'):
                self.apply(tree({'a.md': '2'}), expect=first)
        finally:
            p.plan = real_plan
        self.assertEqual(p.branch_head(self.repo, 'website'), other)

    def test_a_branch_the_tool_did_not_create_is_never_overwritten(self):
        with self.assertRaisesRegex(p.Refused, 'was not generated by this tool'):
            self.apply(tree({'index.md': 'hi'}), branch='main', expect=run(self.repo, 'git', 'rev-parse', 'main'))

    def test_a_tree_built_from_uncommitted_source_is_refused_unless_allowed(self):
        t = tree({'index.md': 'hi'}, dirty=True)
        with self.assertRaisesRegex(p.Refused, 'uncommitted source'):
            self.apply(t)
        self.assertTrue(self.apply(t, allow_dirty=True))

    def test_a_directory_that_was_not_constructed_is_refused(self):
        d = tempfile.mkdtemp()
        with self.assertRaisesRegex(p.Refused, 'was not made by construct.py'):
            p.plan(self.repo, d, 'website')


if __name__ == '__main__':
    unittest.main(verbosity=1)
