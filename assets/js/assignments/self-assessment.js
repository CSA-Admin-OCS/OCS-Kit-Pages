// The self-assessment that goes with a submission: four ratings from 1 to 5 and a short written reflection.
// Spring refuses a file upload without them (400) and stores them with a link submission, so every submission
// form on the Education pages asks for them (_includes/self-assessment-fields.html) and sends them along.

export const SELF_ASSESSMENT_RATINGS = [
  ['technicalExcellence', 'technical excellence'],
  ['communication', 'communication'],
  ['workHabits', 'work habits'],
  ['aiOrchestration', 'AI orchestration'],
];

/** Read the self-assessment fields of a submission form. Throws an Error that says what is still missing. */
export function readSelfAssessment(form) {
  const assessment = {};
  for (const [name, label] of SELF_ASSESSMENT_RATINGS) {
    const value = Number(form.elements[name]?.value);
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error(`Rate your ${label} from 1 to 5 before submitting.`);
    }
    assessment[name] = value;
  }
  const reflection = (form.elements.selfAssessmentReflection?.value || '').trim();
  if (!reflection) throw new Error('Add a short reflection on your work before submitting.');
  assessment.selfAssessmentReflection = reflection;
  return assessment;
}

/** The same fields as parts of a multipart form, for the file upload route. */
export function appendSelfAssessment(formData, assessment) {
  for (const [name, value] of Object.entries(assessment)) formData.append(name, String(value));
}
