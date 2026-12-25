// An outcome the user should hear about (duplicate, not found). errorWrapper
// answers `{ message }` with this status and Sentry skips it.
export class ExpectedError extends Error {
  status: 400 | 404 | 409;

  constructor(status: ExpectedError["status"], message: string) {
    super(message);
    this.status = status;
  }
}
