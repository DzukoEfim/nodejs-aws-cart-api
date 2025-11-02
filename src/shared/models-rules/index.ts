export function getUserIdFromRequest(request): string {
  console.log(
    'getUserIdFromRequest: requestContext: ',
    request?.requestContext,
  );
  return request?.requestContext?.authorizer?.login;
}
