const md5 = require("md5")
const User = require('../models/user.model')
const ForgotPassword = require('../models/forgot-password.model')
const generateHelper = require("../../../helper/generate")
const sendMailHelper = require("../../../helper/sendMail")

//[POST] /api/v1/users/register
module.exports.register = async (req, res) => {

  req.body.password = md5(req.body.password);

  const existEmail = await User.findOne({
    email: req.body.email,
    deleted: false
  })

  if (existEmail) {
    res.json({
      code: 400,
      message: "Email da tom tai"
    })
  }
  else {

    const user = new User(req.body);

    await user.save();

    const token = user.token;
    res.cookie('token', token);

    res.json({
      code: 200,
      message: "Dang ky thanh cong",
      token: token
    })
  }

}
//[POST] /api/v1/users/login
module.exports.login = async (req, res) => {

  const email = req.body.email;
  const password = req.body.password;

  const user = await User.findOne({
    email: email,
    deleted: false
  })

  if (!user) {
    res.json({
      code: 400,
      message: "User khong ton tai"
    });
    return;
  }
  if (md5(password) !== user.password) {
    res.json({
      code: 400,
      message: "Sai mat khau"
    });
  }
  const token = user.token;
  res.cookie('token', token);
  res.json({
    code: 200,
    message: "Dang nhap thanh cong",
    token: token
  });


}
//[POST] /api/v1/users/password/forgotPassword
module.exports.forgotPassword = async (req, res) => {

  const email = req.body.email;

  const user = await User.findOne({
    email: email,
    deleted: false
  })

  if (!user) {
    res.json({
      code: 400,
      message: "Email khong ton tai"
    });
    return;
  }

  const otp = generateHelper.generateRandomNumber(8);
  const timeExpire = 5;

  //luu data va data base
  const objectForgotPassword = {
    email: email,
    otp: otp,
    expireAt: Date.now() + timeExpire * 60 * 1000
  }
  const forgotPassword = new ForgotPassword(objectForgotPassword);
  await forgotPassword.save();

  //gui opt qua email user
  const subject = 'Ma otp xac minh lay lai mat khau';
  const html = `Ma OTP lay lai mat khau cua ban la <b>${otp}</b>(Su dung trong 5 phut)`;
  sendMailHelper.sendMail(email, subject, html)
  res.json({
    code: 200,
    message: "Da gui ma opt qua email"
  });
}



//[POST] /api/v1/users/password/otp
module.exports.otpPassword = async (req, res) => {

  const email = req.body.email;
  const otp = req.body.otp;


  const result = await ForgotPassword.findOne({
    email: email,
    otp: otp
  })

  if (!result) {
    res.json({
      code: 400,
      message: "OTP khong ton tai "
    });
    return;
  }
  const user = await User.findOne({
    email: email
  })

  const token = user.token;
  res.cookie('token', token)
  res.json({
    code: 200,
    message: "Xac thuc thanh cong",
    token: token
  });
}

//[POST] /api/v1/users/password/reset
module.exports.resetPassword = async (req, res) => {

  const token = req.cookies.token;
  const password = req.body.password;


  const user = await User.findOne({
    token: token,
    deleted: false
  })



  if (md5(password) === user.password) {
    res.json({
      code: 400,
      message: "Vui long nhap mat khau moi khac mk cu"
    });
    return;
  }

  await User.updateOne({
    token: token
  }, {
    password: md5(password)
  })

  res.json({
    code: 200,
    message: "Doi mat khau thanh cong",

  });
}
//[GET] /api/v1/users/detail
module.exports.detail = async (req, res) => {

  res.json({
    code: 200,
    message: "Thanh cong",
    info: req.user
  });
}

//[GET] /api/v1/users/list
module.exports.list = async (req, res) => {

  const users = await User.find({ deleted: false }).select("fullName email");
  console.log(users);

  res.json({
    code: 200,
    message: "Thanh cong",
    data: users
  });
}