export class NotLoggedInError extends Error {
  constructor() {
    super('Faça login no Instagram antes de analisar.')
  }
}

export class InstagramRequestError extends Error {
  constructor(httpStatus) {
    super(
      httpStatus === 429
        ? 'O Instagram limitou as requisições. Espere alguns minutos e tente de novo.'
        : `O Instagram respondeu com erro (status ${httpStatus}).`,
    )
    this.httpStatus = httpStatus
  }
}
