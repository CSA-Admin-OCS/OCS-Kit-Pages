// Which submission form an assignment accepts. Spring compares every submission's content type with the assignment's
// own type and refuses a mismatch ("Submission content type does not match the assignment type"), so the submit
// area on an assignment page offers only the form that will be accepted instead of two tabs and a 400.
//
// The four types Spring grades are "file" (the default), "link", "github_issue" and "code". The last three are all
// submitted as a link, but Spring also checks the link: a github_issue needs a public GitHub issue or file URL and
// code needs a Gist URL. An assignment type is free text in Spring's own screens, so anything else (or a lookup
// that fails) leaves both tabs showing and Spring stays the judge.

const LINK_TYPES = ['link', 'github_issue', 'code'];

const LINK_WORDING = {
  link: { label: 'Submission Link', placeholder: 'https://...' },
  github_issue: { label: 'GitHub Issue or File Link', placeholder: 'https://github.com/owner/repo/issues/1' },
  code: { label: 'Gist Link', placeholder: 'https://gist.github.com/username/...' },
};

/** The assignment's type from Spring, lower-cased ("file", "link", "github_issue", "code"), or '' when it cannot be told. */
export async function fetchAssignmentType(javaURI, fetchOptions, assignmentId) {
  if (assignmentId === null || assignmentId === undefined || assignmentId === '') return '';
  try {
    const res = await fetch(`${javaURI}/api/assignments/`, fetchOptions);
    if (!res.ok) return '';
    const assignments = await res.json();
    const found = Array.isArray(assignments) ? assignments.find((a) => String(a.id) === String(assignmentId)) : null;
    return String(found?.assignmentType || '').trim().toLowerCase();
  } catch (_) {
    return '';
  }
}

/** Which form an assignment type is submitted with: 'file', 'link', or '' when both should stay on offer. */
export function submissionKindFor(type) {
  if (type === 'file') return 'file';
  return LINK_TYPES.includes(type) ? 'link' : '';
}

/** The content type to send with a link submission: the assignment's own link type, or plain 'link' when unknown. */
export function linkContentType(type) {
  return LINK_TYPES.includes(type) ? type : 'link';
}

/**
 * Leave only the allowed tab and form showing in a submit area (the element holding the tabs and both forms,
 * each marked with data-submission-type) and open its form. Does nothing when the type does not decide it.
 * Returns the kind that was kept, or '' when both stay.
 */
export function showAllowedSubmission(root, type) {
  const kind = submissionKindFor(type);
  if (!root || !kind) return '';
  for (const el of root.querySelectorAll('[data-submission-type]')) {
    const allowed = el.dataset.submissionType === kind;
    el.hidden = !allowed;
    el.classList.toggle('active', allowed);
  }
  if (kind === 'link') {
    const wording = LINK_WORDING[linkContentType(type)];
    const input = root.querySelector('form[data-submission-type="link"] input[type="url"]');
    const label = input && input.id ? root.querySelector(`label[for="${input.id}"]`) : null;
    if (input) input.placeholder = wording.placeholder;
    if (label) label.textContent = wording.label;
  }
  return kind;
}
