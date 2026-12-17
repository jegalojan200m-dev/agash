export interface ProblemDetails {
  type?: string;
  title?: string;
  status: number;
  detail: string;
  instance?: string;
  requestId?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly problem: ProblemDetails;
  public readonly requestId?: string;

  constructor(problem: ProblemDetails) {
    super(problem.detail || problem.title || 'An unexpected API error occurred');
    this.name = 'ApiError';
    this.status = problem.status;
    this.problem = problem;
    this.requestId = problem.requestId;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static fromResponse(status: number, data: any): ApiError {
    let detail = 'An error occurred';
    if (typeof data === 'string') {
      detail = data;
    } else if (data?.detail) {
      if (Array.isArray(data.detail)) {
        detail = data.detail.join(', ');
      } else {
        detail = String(data.detail);
      }
    } else if (data?.message) {
      if (Array.isArray(data.message)) {
        detail = data.message.join(', ');
      } else {
        detail = String(data.message);
      }
    }

    return new ApiError({
      type: data?.type || 'about:blank',
      title: data?.title || 'API Error',
      status: status,
      detail: detail,
      instance: data?.instance,
      requestId: data?.requestId,
      errors: data?.errors,
    });
  }
}
