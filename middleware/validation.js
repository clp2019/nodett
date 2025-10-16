const validateRegistration = (req, res, next) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: '用户名和密码是必填项!'
    });
  }
  
  const regex = /^[a-zA-Z0-9]{8,}$/;
  if (!regex.test(username)) {
    return res.status(400).json({
      success: false,
      message: '用户名必须是字母和数字，并且至少8个字符!'
    });
  }
  
  if (!regex.test(password)) {
    return res.status(400).json({
      success: false,
      message: '密码必须是字母和数字，并且至少8个字符!'
    });
  }
  
  next();
};

const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: '用户名和密码是必填项!'
    });
  }
  
  next();
};

module.exports = { validateRegistration, validateLogin };