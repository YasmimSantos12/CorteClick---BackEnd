export function validate({ body, params } = {}) {
  return (req, res, next) => {
    try {
      if (body) req.body = body.parse(req.body);
      if (params) req.params = params.parse(req.params);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
