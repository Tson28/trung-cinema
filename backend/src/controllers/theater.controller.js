const mongoose = require('mongoose')
const Theater = require('../models/Theater.model')

function validateObjectId(id) {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return false
  return true
}

const getTheaters = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, city, search } = req.query
    const query = { isActive: true }

    if (city) query.city = city
    if (search) query.name = { $regex: search, $options: 'i' }

    const skip = (parseInt(page) - 1) * parseInt(limit)

    const [theaters, total] = await Promise.all([
      Theater.find(query).skip(skip).limit(parseInt(limit)).lean(),
      Theater.countDocuments(query),
    ])

    const cities = await Theater.distinct('city', { isActive: true })

    res.json({
      success: true,
      data: {
        theaters,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
        cities,
      },
    })
  } catch (error) {
    next(error)
  }
}

const getTheaterById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Rạp không hợp lệ' })
    }
    const theater = await Theater.findById(id).lean()
    if (!theater) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy rạp' })
    }
    res.json({ success: true, data: theater })
  } catch (error) {
    next(error)
  }
}

const createTheater = async (req, res, next) => {
  try {
    const theater = await Theater.create(req.body)
    res.status(201).json({ success: true, message: 'Thêm rạp thành công', data: theater })
  } catch (error) {
    next(error)
  }
}

const updateTheater = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Rạp không hợp lệ' })
    }
    const theater = await Theater.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
    if (!theater) return res.status(404).json({ success: false, message: 'Không tìm thấy rạp' })
    res.json({ success: true, message: 'Cập nhật thành công', data: theater })
  } catch (error) {
    next(error)
  }
}

const deleteTheater = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Rạp không hợp lệ' })
    }
    await Theater.findByIdAndUpdate(id, { isActive: false })
    res.json({ success: true, message: 'Xóa rạp thành công' })
  } catch (error) {
    next(error)
  }
}

module.exports = { getTheaters, getTheaterById, createTheater, updateTheater, deleteTheater }
