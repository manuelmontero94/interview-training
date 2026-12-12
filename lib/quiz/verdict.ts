// `why` strings start with "Correct." / "Incorrect." (or "Correcto." /
// "Incorrecto."); the headings and labels around them already say so.
export const stripVerdict = (why: string) =>
  why.replace(/^(in)?correct[oa]?\.\s*/i, "");
