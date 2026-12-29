export class NotLoggedInError extends Error {
  constructor() {
    super('Faça login no Instagram antes de analisar.')
  }
}

export class RateLimitedError extends Error {
  constructor() {
    super('O Instagram limitou as requisições. Espere alguns minutos e tente de novo.')
  }
}

export class SessionExpiredError extends Error {
  constructor() {
    super('Sua sessão do Instagram expirou ou foi bloqueada. Entre de novo e tente outra vez.')
  }
}

export class NetworkUnavailableError extends Error {
  constructor() {
    super('Sem conexão com o Instagram. Confira sua internet e tente de novo.')
  }
}

export class InstagramRequestError extends Error {
  constructor(httpStatus) {
    super(`O Instagram respondeu com erro (status ${httpStatus}).`)
    this.httpStatus = httpStatus
  }
}

export class UnexpectedInstagramResponseError extends Error {
  constructor() {
    super('O Instagram respondeu num formato inesperado. Tente de novo mais tarde.')
  }
}

export class UserListTooLargeError extends Error {
  constructor() {
    super('Sua lista é grande demais para analisar por aqui.')
  }
}

export class FollowsBackError extends Error {
  constructor() {
    super('Essa conta te segue, então nada foi feito.')
  }
}

export class ActionBlockedError extends Error {
  constructor() {
    super('O Instagram bloqueou temporariamente essa ação na sua conta. Os unfollows ficam pausados por 2 horas.')
  }
}

export class FollowCheckInconclusiveError extends Error {
  constructor() {
    super('Não deu para confirmar se essa conta te segue, então nada foi feito.')
  }
}

export class UnfollowRejectedError extends Error {
  constructor() {
    super('O Instagram recusou o unfollow.')
  }
}
