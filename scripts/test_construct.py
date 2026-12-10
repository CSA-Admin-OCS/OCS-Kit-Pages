#!/usr/bin/env python3
"""Tests for scripts/construct.py: python3 scripts/test_construct.py (make construct-test).

The first group uses small made-up trees, so each rule is tested alone. The second constructs the real Website
mode from this repository and then breaks the result, to show that every check can fail."""
import json
import os
import re
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import construct as c

MANIFEST = {'mode': 'website', 'kit': 'website', 'backend': 'none', 'required': ['index.md'],
            'remove': [], 'tooling': ['scripts/'], 'config': {}, 'forbid_files': ['CNAME']}


def tree(files):
    """A temporary directory holding {path: text}."""
    root = tempfile.mkdtemp(prefix='construct-test-')
    for path, text in files.items():
        c.write(os.path.join(root, path), text)
    return root


class Config(unittest.TestCase):
    TEXT = ('title: Site\ngoogle_client_id: "123"\nspring: true\nkit:\n  name: education\n  backend:\n'
            '    flask: "https://f"\n    spring: "https://s"\n  # note\n  build: all\nexclude:\n  - "kits/"\nafter: 1\n')

    def edit(self, **rules):
        return c.edit_config(self.TEXT, rules)

    def test_drops_a_top_level_key_and_a_whole_nested_block(self):
        out = self.edit(drop=['google_client_id', 'kit.backend'])
        self.assertNotIn('google_client_id', out)
        self.assertNotIn('backend', out)
        self.assertNotIn('https://f', out)
        self.assertIn('  build: all', out)       # what follows the block stays
        self.assertIn('after: 1', out)

    def test_sets_a_nested_key_without_touching_a_similar_one(self):
        out = self.edit(set={'kit.name': 'website', 'spring': 'false'})
        self.assertIn('  name: website', out)
        self.assertIn('spring: false', out)
        self.assertNotIn('kit.name', out)

    def test_setting_a_missing_key_is_an_error_not_a_silent_skip(self):
        with self.assertRaises(c.ConstructionError):
            self.edit(set={'kit.nothing': '1'})

    def test_adds_excludes_once(self):
        out = self.edit(exclude_add=['scripts/', 'kits/'])
        self.assertEqual(c.exclude_list(out), ['scripts/', 'kits/'])


class References(unittest.TestCase):
    def test_a_layout_is_used_by_name_in_front_matter_only(self):
        self.assertTrue(c.references('a.md', '---\nlayout: dashboard\n---\n', '_layouts/dashboard.html'))
        self.assertFalse(c.references('a.md', 'the dashboard layout is nice', '_layouts/dashboard.html'))

    def test_an_include_is_used_by_path(self):
        self.assertTrue(c.references('a.html', '{%- include nav/x.html a=1 -%}', '_includes/nav/x.html'))
        self.assertFalse(c.references('a.html', '{% include nav/xy.html %}', '_includes/nav/x.html'))

    def test_a_script_is_used_through_a_quoted_path_or_a_relative_import(self):
        target = 'assets/js/api/config.js'
        self.assertTrue(c.references('p.html', 'import {a} from "{{ site.baseurl }}/assets/js/api/config.js";', target))
        self.assertTrue(c.references('assets/js/api/login.js', "import { u } from './config.js';", target))
        self.assertTrue(c.references('assets/js/pages/x.js', "import('../api/config.js')", target))
        self.assertFalse(c.references('p.html', '<!-- see assets/js/api/config.js for details -->', target))

    def test_a_page_that_mentions_a_removed_page_is_not_a_dependent(self):
        self.assertFalse(c.references('a.js', 'go("navigation/blog.md")', 'navigation/blog.md'))


class Prune(unittest.TestCase):
    def prune(self, files, manifest=None, placed=()):
        out = tree(files)
        removed = c.prune(out, {**MANIFEST, **(manifest or {})}, list(placed))
        return out, removed

    def test_a_backend_file_goes_and_so_does_everything_that_needs_it(self):
        out, removed = self.prune({
            'index.md': '---\nlayout: page\n---\nHello',
            '_layouts/dash.html': '<script>fetch(javaURI + "/api/x")</script>',
            'profile.md': '---\nlayout: dash\n---\nProfile',
            'assets/js/call.js': 'const u = pythonURI;',
            'ok.md': '---\nlayout: page\n---\n<script src="/assets/js/call.js"></script>',
            'free.md': '---\nlayout: page\n---\nNo backend here',
        })
        self.assertEqual(set(removed), {'_layouts/dash.html', 'profile.md', 'assets/js/call.js', 'ok.md'})
        self.assertEqual(removed['profile.md'], 'depends on _layouts/dash.html')
        self.assertTrue(os.path.exists(os.path.join(out, 'free.md')))
        self.assertFalse(os.path.exists(os.path.join(out, 'profile.md')))

    def test_tooling_is_not_scanned(self):
        _, removed = self.prune({'index.md': 'x', 'scripts/test.js': 'fetch(pythonURI)'})
        self.assertEqual(removed, {})

    def test_a_required_file_that_would_go_stops_the_construction_and_says_why(self):
        files = {'index.md': '---\nlayout: dash\n---\n', '_layouts/dash.html': 'javaURI'}
        with self.assertRaisesRegex(c.ConstructionError, r'needs index\.md, but it depends on _layouts/dash\.html, which reaches a backend'):
            self.prune(files)

    def test_a_replacement_file_that_reaches_a_backend_stops_the_construction(self):
        with self.assertRaises(c.ConstructionError):
            self.prune({'index.md': 'x', '_includes/head.html': 'pythonURI'}, placed=['_includes/head.html'])

    def test_manifest_removals_take_whole_directories(self):
        _, removed = self.prune({'index.md': 'x', 'modes/a/b.json': '{}', 'modes/c.md': 'c'}, {'remove': ['modes/']})
        self.assertEqual(set(removed), {'modes/a/b.json', 'modes/c.md'})


class Checks(unittest.TestCase):
    def problems(self, files, manifest=None):
        return c.check_tree(tree(files), {**MANIFEST, **(manifest or {})})

    def test_a_clean_tree_passes(self):
        self.assertEqual(self.problems({'index.md': '---\nlayout: page\n---\nHi'}), [])

    def test_each_kind_of_problem_is_reported(self):
        found = self.problems({'a.js': 'fetch(`${javaURI}/api/x`)', 'b.html': 'ca-12345678-abcdefghijklmnopqrstu.apps.googleusercontent.com'.replace('ca-', '123456789012-'),
                               'c.html': 'gtag("config", "G-ABCDEF1234")', 'CNAME': 'example.org', 'd.md': '---\nlayout: nothere\n---\n'})
        text = '\n'.join(found)
        for expect in ('a.js: reaches a backend', 'b.html: contains a Google OAuth client id', 'c.html: contains a Google Analytics id',
                       'CNAME: must not be', 'index.md: required but missing', "d.md: layout 'nothere' does not exist"):
            self.assertIn(expect, text)

    def test_the_theme_layouts_exist_without_a_file(self):
        self.assertEqual(self.problems({'index.md': '---\nlayout: post\n---\n'}), [])


class Website(unittest.TestCase):
    """The real Website mode, constructed from this repository."""
    @classmethod
    def setUpClass(cls):
        cls.out = os.path.join(tempfile.mkdtemp(prefix='website-'), 'tree')
        cls.report, cls.problems = c.construct(c.ROOT, 'website', cls.out)
        cls.manifest = c.load_manifest(c.ROOT, 'website')

    def test_all_checks_pass(self):
        self.assertEqual(self.problems, [])

    def test_the_tree_is_source_only_and_says_where_it_came_from(self):
        files = c.walk(self.out)
        for generated in c.GENERATED + ['_site/index.html']:
            self.assertNotIn(generated, files)
        self.assertFalse([f for f in files if f.startswith(('modes/', '.git/'))])
        self.assertNotIn('scripts/construct.py', files)
        info = json.loads(c.read(os.path.join(self.out, 'CONSTRUCTION.json')))
        self.assertEqual((info['mode'], info['kit'], info['construction_version']), ('website', 'website', c.VERSION))

    def test_the_shared_header_head_post_and_base_are_replaced(self):
        for path in ('_includes/themes/minima/header.html', '_includes/head-custom.html', '_includes/themes/minima/base.html', '_layouts/post.html'):
            self.assertEqual(c.read(os.path.join(self.out, path)), c.read(os.path.join(c.ROOT, 'modes/website/overlay', path)))
        header = c.read(os.path.join(self.out, '_includes/themes/minima/header.html'))
        self.assertNotIn('loginArea', header)
        self.assertNotIn('login.js', header)

    def test_the_config_has_no_backend_and_names_the_kit(self):
        config = c.read(os.path.join(self.out, '_config.yml'))
        self.assertIn('  name: website', config)
        self.assertIn('  build: kit', config)
        self.assertNotIn('flask_local', config)
        self.assertNotIn('https://flask', config)
        self.assertIsNone(re.search(r'^\s+backend:', config, re.M))
        self.assertIn('title: "Your Website"', config)
        self.assertNotIn('Your School', config.split('kit:')[0])

    def test_backend_pages_are_absent_not_hidden(self):
        files = c.walk(self.out)
        for gone in ('navigation/authentication/login.md', 'navigation/signup.md', 'assets/js/api/config.js', '_layouts/profile.html'):
            self.assertNotIn(gone, files)

    def test_what_the_kit_leaves_out_is_deleted_not_just_hidden(self):
        self.assertGreater(len(self.report['left_out_by_kit']), 50)
        for entry in self.report['left_out_by_kit']:
            self.assertFalse(os.path.exists(os.path.join(self.out, entry.rstrip('/'))), entry)
        self.assertFalse(os.path.exists(os.path.join(self.out, 'lessons')))

    def test_a_construction_never_writes_into_an_existing_directory(self):
        with self.assertRaises(c.ConstructionError):
            c.construct(c.ROOT, 'website', self.out)

    def test_each_check_fails_when_the_tree_is_broken(self):
        def broken(change):
            copy = os.path.join(tempfile.mkdtemp(prefix='broken-'), 'tree')
            import shutil
            shutil.copytree(self.out, copy)
            change(copy)
            return c.check_tree(copy, self.manifest)
        self.assertTrue(broken(lambda d: c.write(os.path.join(d, 'navigation/x.md'), '<script>fetch(pythonURI)</script>')))
        self.assertTrue(broken(lambda d: c.write(os.path.join(d, 'CNAME'), 'pages.example.org')))
        self.assertTrue(broken(lambda d: os.remove(os.path.join(d, 'index.md'))))
        self.assertTrue(broken(lambda d: c.write(os.path.join(d, '_config.yml'), c.read(os.path.join(d, '_config.yml')) + '\ngoogle_client_id: "123456789012-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com"\n')))
        self.assertTrue(broken(lambda d: os.remove(os.path.join(d, '_layouts/post.html'))))


class Manifest(unittest.TestCase):
    def test_a_mode_without_a_manifest_is_refused(self):
        with self.assertRaisesRegex(c.ConstructionError, 'no manifest'):
            c.load_manifest(c.ROOT, 'nothing')


if __name__ == '__main__':
    unittest.main(verbosity=1)
