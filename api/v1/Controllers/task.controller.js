const pagination = require("../../../helper/pagination");
const searchHelper = require("../../../helper/search");
const Task = require("../models/task.model");


//[GET] /api/v1/tasks
module.exports.index = async (req, res) => {
  const find = {
    $or: [
      { createdBy: req.user.id },
      { listUser: req.user.id }
    ],
    deleted: false
  }

  if (req.query.status) {
    find.status = req.query.status;
  }
  console.log(req.query);
  //sort
  const sort = {}
  if (req.query.sortKey) {
    sort[req.query.sortKey] = req.query.sortValue;
  }

  //pagination
  let initPagination = {
    currentPage: 1,
    limitItems: 2
  }
  const countTasks = await Task.countDocuments(find);
  const objectPagination = pagination(
    initPagination,
    req.query,
    countTasks
  )
  //search
  const objectSearch = searchHelper(req.query)

  if (objectSearch.keyword) {
    find.title = objectSearch.regex
  }

  const tasks = await Task.find(find)
    .sort(sort)
    .limit(objectPagination.limitItems)
    .skip(objectPagination.skip);

  res.json(tasks);
}


//[GET] /api/v1/tasks/detail/:id
module.exports.detail = async (req, res) => {
  const id = req.params.id;
  const tasks = await Task.find({ _id: id, deleted: false });

  res.json(tasks);
}

//[PATCH] /api/v1/tasks/change-status/:id
module.exports.changeStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const status = req.body.status;
    await Task.updateOne({
      _id: id
    }, {
      status: status
    })

    console.log(req.body);


    res.json({
      code: 200,
      message: "Cap nhap trang thai thanh cong"
    });
  } catch (error) {
    res.json({
      code: 400,
      message: "Khong ton tai"
    });
  }

}

//[PATCH] /api/v1/tasks/change-multi
module.exports.changeMulti = async (req, res) => {
  try {
    const { ids, key, value } = req.body;

    switch (key) {

      case 'status':
        await Task.updateMany({
          _id: { $in: ids }
        }, {
          status: value
        })
        res.json({
          code: 200,
          message: "Cap nhap trang thai thanh cong"
        });
        break;

      default:
        res.json({
          code: 400,
          message: "Khong ton tai"
        });
        break;
    }

  } catch (error) {
    res.json({
      code: 400,
      message: "Khong ton tai"
    });
  }

}

//[POST] /api/v1/tasks/create
module.exports.create = async (req, res) => {
  try {
    req.body.createdBy = req.user.id;
    const task = new Task(req.body);
    const data = await task.save();
    res.json({
      code: 200,
      message: "Tao thanh cong",
      data: data
    });
  } catch (error) {
    res.json({
      code: 400,
      message: "Loi"
    });
  }

}

//[PATCH] /api/v1/tasks/edit/:id
module.exports.edit = async (req, res) => {
  try {
    const id = req.params.id;
    await Task.updateOne({ _id: id }, req.body);
    res.json({
      code: 200,
      message: "Sua thanh cong",

    });
  } catch (error) {
    res.json({
      code: 400,
      message: "Loi"
    });
  }
}

//[PATCH] /api/v1/tasks/edit/:id
module.exports.delete = async (req, res) => {
  try {
    const id = req.params.id;
    await Task.updateOne({ _id: id }, {
      deleted: true,
      deletedAt: new Date()
    });
    res.json({
      code: 200,
      message: "Xoa thanh cong",

    });
  } catch (error) {
    res.json({
      code: 400,
      message: "Loi"
    });
  }
}

//[DELETE] /api/v1/tasks/delete-multi
module.exports.deleteMulti = async (req, res) => {
  try {
    const { ids, key } = req.body;

    switch (key) {
      case 'delete':
        await Task.updateMany({
          _id: { $in: ids }
        }, {
          deleted: true,
          deletedAt: Date.now()
        })
        res.json({
          code: 200,
          message: "Xoa thanh cong"
        });
        break;

      default:
        res.json({
          code: 400,
          message: "Khong ton tai"
        });
        break;
    }

  } catch (error) {
    res.json({
      code: 400,
      message: "Khong ton tai"
    });
  }

}