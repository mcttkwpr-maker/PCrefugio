interface Context {
  request: Request;
  next(): Promise<Response>;
}

export const onRequest = async ({ request, next }: Context): Promise<Response> => {
  const url = new URL(request.url);

  if (url.hostname === 'www.practicacolectivaelrefugio.com') {
    url.hostname = 'practicacolectivaelrefugio.com';
    return Response.redirect(url.toString(), 301);
  }

  return next();
};
