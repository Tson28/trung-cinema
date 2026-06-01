const mongoose = require('mongoose')
const Showtime = require('../models/Showtime.model')
const Movie = require('../models/Movie.model')
const Theater = require('../models/Theater.model')

// Validate MongoDB ObjectId - return 400 if invalid, null if valid
function validateObjectId(id) {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return false
  return true
}

// Safely query a showtime by ID, returning 404 if not found or invalid
async function findShowtimeById(id, res) {
  if (!validateObjectId(id)) {
    res.status(404).json({ success: false, message: 'Suất chiếu không hợp lệ' })
    return null
  }
  const showtime = await Showtime.findById(id).populate('movie').populate('theater').lean()
  if (!showtime) {
    res.status(404).json({ success: false, message: 'Không tìm thấy suất chiếu' })
    return null
  }
  return showtime
}

const getShowtimes = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, movieId, theaterId, date, city } = req.query
    const query = { isActive: true }

    // Only add filters if they look like valid ObjectIds
    if (movieId && validateObjectId(movieId)) query.movie = movieId
    if (theaterId && validateObjectId(theaterId)) query.theater = theaterId
    if (date) {
      const start = new Date(date)
      start.setHours(0, 0, 0, 0)
      const end = new Date(date)
      end.setHours(23, 59, 59, 999)
      query.date = { $gte: start, $lte: end }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)

    const showtimes = await Showtime.find(query)
      .populate('movie', 'title slug poster duration status')
      .populate('theater', 'name city address')
      .sort({ date: 1, startTime: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    const total = await Showtime.countDocuments(query)

    res.json({
      success: true,
      data: {
        showtimes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    })
  } catch (error) {
    next(error)
  }
}

const getShowtimeById = async (req, res, next) => {
  try {
    const { id } = req.params
    const showtime = await findShowtimeById(id, res)
    if (!showtime) return
    res.json({ success: true, data: showtime })
  } catch (error) {
    next(error)
  }
}

const getShowtimesByMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params
    const { date, city } = req.query

    // Validate movieId or skip the filter gracefully
    const query = { isActive: true }
    if (movieId && validateObjectId(movieId)) {
      query.movie = movieId
    }

    if (date) {
      const start = new Date(date)
      start.setHours(0, 0, 0, 0)
      const end = new Date(date)
      end.setHours(23, 59, 59, 999)
      query.date = { $gte: start, $lte: end }
    }

    const showtimes = await Showtime.find(query)
      .populate('theater', 'name city address rooms')
      .sort({ date: 1, startTime: 1 })
      .lean()

    res.json({ success: true, data: showtimes })
  } catch (error) {
    next(error)
  }
}

const getShowtimesByTheater = async (req, res, next) => {
  try {
    const { theaterId } = req.params
    const { date } = req.query

    const query = { isActive: true }
    if (theaterId && validateObjectId(theaterId)) {
      query.theater = theaterId
    }

    if (date) {
      const start = new Date(date)
      start.setHours(0, 0, 0, 0)
      const end = new Date(date)
      end.setHours(23, 59, 59, 999)
      query.date = { $gte: start, $lte: end }
    }

    const showtimes = await Showtime.find(query)
      .populate('movie', 'title slug poster duration')
      .sort({ date: 1, startTime: 1 })
      .lean()

    res.json({ success: true, data: showtimes })
  } catch (error) {
    next(error)
  }
}

const createShowtime = async (req, res, next) => {
  try {
    const showtime = await Showtime.create(req.body)
    res.status(201).json({ success: true, message: 'Tạo suất chiếu thành công', data: showtime })
  } catch (error) {
    next(error)
  }
}

const updateShowtime = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Suất chiếu không hợp lệ' })
    }
    const showtime = await Showtime.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
    if (!showtime) return res.status(404).json({ success: false, message: 'Không tìm thấy suất chiếu' })
    res.json({ success: true, message: 'Cập nhật thành công', data: showtime })
  } catch (error) {
    next(error)
  }
}

const deleteShowtime = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Suất chiếu không hợp lệ' })
    }
    await Showtime.findByIdAndUpdate(id, { isActive: false })
    res.json({ success: true, message: 'Xóa suất chiếu thành công' })
  } catch (error) {
    next(error)
  }
}

const lockSeats = async (req, res, next) => {
  try {
    const { id } = req.params
    const { seats } = req.body
    const userId = req.userId

    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Suất chiếu không hợp lệ' })
    }
    const showtime = await Showtime.findById(id)
    if (!showtime) return res.status(404).json({ success: false, message: 'Không tìm thấy suất chiếu' })

    for (const seat of seats) {
      const existing = showtime.bookedSeats.find(
        b => b.row === seat.row && b.seat === seat.seat
      )
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Ghế ${seat.row}${seat.seat} đã được đặt`,
        })
      }

      const lockedIndex = showtime.lockedSeats.findIndex(
        s => s.row === seat.row && s.seat === seat.seat && s.lockedBy.toString() !== userId.toString()
      )
      if (lockedIndex !== -1) {
        return res.status(400).json({
          success: false,
          message: `Ghế ${seat.row}${seat.seat} đang được giữ bởi người khác`,
        })
      }

      const existingLock = showtime.lockedSeats.find(
        s => s.row === seat.row && s.seat === seat.seat && s.lockedBy.toString() === userId.toString()
      )
      if (!existingLock) {
        showtime.lockedSeats.push({
          row: seat.row,
          seat: seat.seat,
          lockedBy: userId,
          lockedAt: new Date(),
          expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        })
      }
    }

    showtime.lockedSeats = showtime.lockedSeats.filter(
      s => s.expiresAt > new Date()
    )

    await showtime.save()

    res.json({ success: true, message: 'Đã giữ ghế thành công', data: showtime.lockedSeats })
  } catch (error) {
    next(error)
  }
}

const unlockSeats = async (req, res, next) => {
  try {
    const { id } = req.params
    const { seats } = req.body
    const userId = req.userId

    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Suất chiếu không hợp lệ' })
    }
    const showtime = await Showtime.findById(id)
    if (!showtime) return res.status(404).json({ success: false, message: 'Không tìm thấy suất chiếu' })

    showtime.lockedSeats = showtime.lockedSeats.filter(
      s => !(s.row === seats[0]?.row && s.seat === seats[0]?.seat && s.lockedBy.toString() === userId.toString())
    )

    await showtime.save()

    res.json({ success: true, message: 'Đã mở ghế thành công' })
  } catch (error) {
    next(error)
  }
}

const getLockedSeats = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!validateObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Suất chiếu không hợp lệ' })
    }
    const showtime = await Showtime.findById(id)

    if (!showtime) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy suất chiếu' })
    }

    const now = new Date()
    const locked = showtime.lockedSeats.filter(s => s.expiresAt > now)
    const booked = showtime.bookedSeats

    res.json({
      success: true,
      data: { locked, booked },
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getShowtimes,
  getShowtimeById,
  getShowtimesByMovie,
  getShowtimesByTheater,
  createShowtime,
  updateShowtime,
  deleteShowtime,
  lockSeats,
  unlockSeats,
  getLockedSeats,
}
