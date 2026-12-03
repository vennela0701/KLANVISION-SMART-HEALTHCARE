import jwt from 'jsonwebtoken';
export function protect(req,res,next){
     const h=req.headers.authorization||'';
     const token=h.startsWith('Bearer ')?h.slice(7):null;
      if(!token)return res.status(401).json({message:'Login required'});
       try{req.user=jwt.verify(token,process.env.JWT_SECRET);next();

       }catch{return res.status(401).json({message:'Invalid or expired token'});} }
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied. You do not have permission.'
      });
    }

    next();
  };
}
