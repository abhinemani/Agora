// How large an upload may be. Every route that takes a file reads its form through here, so the size is checked
// before the file is read. Server-only.

const MB = 1024 * 1024;
export const MAX_FILE_MB = 15;
export const MAX_FILES = 6;

/** An upload that is refused for its size: the message is for the person, and `code` is the HTTP status. */
export class UploadError extends Error {
  code = 413;
}

const tooLarge = (what: string) => new UploadError(`${what} is over the ${MAX_FILE_MB} MB limit. Split it, or save a smaller copy.`);

/** The request's form, with each file under the limit and no more than `files` of them. */
export async function uploadForm(req: Request, files = 1): Promise<FormData> {
  // The declared length is checked first, so an oversized upload isn't held in memory to be measured.
  if (Number(req.headers.get("content-length")) > files * MAX_FILE_MB * MB + MB) throw files === 1 ? tooLarge("That file") : new UploadError(`Those files are too large together. Upload up to ${files} files of ${MAX_FILE_MB} MB each.`);
  const form = await req.formData();
  const sent = [...form.values()].filter((v): v is File => v instanceof File);
  if (sent.length > files) throw new UploadError(`Upload up to ${files} file${files === 1 ? "" : "s"} at a time.`);
  for (const f of sent) if (f.size > MAX_FILE_MB * MB) throw tooLarge(f.name);
  return form;
}
