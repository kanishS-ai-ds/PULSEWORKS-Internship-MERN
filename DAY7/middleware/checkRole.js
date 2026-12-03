
const checkRole = (req, res, next) => {
  const role = req.body.role;
  if (role !== "Admin") {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  next();
};
module.exports = checkRole;