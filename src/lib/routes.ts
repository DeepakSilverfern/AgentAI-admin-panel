/** Review page for an uploaded policy draft. Used by the upload panel and voice actions. */
export const draftPath = (draftId: string) => `/policies/upload?draft=${encodeURIComponent(draftId)}`;
