import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Edit, Trash2, ShieldCheck, UserX } from 'lucide-react'
import { adminService } from '../lib/services'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [updating, setUpdating] = useState(null)

  const fetchUsers = () => {
    setLoading(true)
    adminService.getUsers({ page, limit: 15, search, role: roleFilter || undefined })
      .then(res => {
        const data = res.data?.data?.users || res.data?.data || []
        if (Array.isArray(data)) {
          setUsers(data)
          setTotalPages(res.data?.data?.totalPages || 1)
        }
      })
      .catch(() => toast.error('Không tải được danh sách người dùng'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchUsers() }, [page, roleFilter])

  const updateRole = async (id, role) => {
    setUpdating(id)
    try {
      await adminService.updateUser(id, { role })
      toast.success(`Cập nhật quyền thành "${role === 'admin' ? 'Admin' : 'User'}"`)
      fetchUsers()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại')
    } finally {
      setUpdating(null)
    }
  }

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Xóa người dùng "${name}"?`)) return
    setUpdating(id)
    try {
      await adminService.deleteUser(id)
      toast.success('Đã xóa người dùng')
      fetchUsers()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xóa thất bại')
    } finally {
      setUpdating(null)
    }
  }

  const toggleActive = async (id, current) => {
    setUpdating(id)
    try {
      await adminService.updateUser(id, { isActive: !current })
      toast.success(!current ? 'Đã kích hoạt tài khoản' : 'Đã vô hiệu hóa tài khoản')
      fetchUsers()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Quản lý Người dùng</h2>
          <p className="text-white/40 text-xs mt-0.5">{users.length} người dùng</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Tìm tên, email..." className="input-field pl-9 text-sm" />
          </div>
          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1) }}
            className="input-field text-sm">
            <option value="">Tất cả quyền</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Người dùng</th>
                <th className="table-header">Email</th>
                <th className="table-header">Số điện thoại</th>
                <th className="table-header">Vai trò</th>
                <th className="table-header">Trạng thái</th>
                <th className="table-header">Ngày đăng ký</th>
                <th className="table-header text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(7)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-white/5 rounded animate-pulse w-24" /></td>)}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="table-cell text-center text-white/30 py-16">Không có người dùng nào</td></tr>
              ) : users.map(u => (
                <tr key={u._id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-cinema-red/20 rounded-full flex items-center justify-center text-cinema-red text-xs font-bold flex-shrink-0">
                        {u.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <p className="text-white font-medium text-sm">{u.name}</p>
                    </div>
                  </td>
                  <td className="table-cell text-white/50 text-xs">{u.email}</td>
                  <td className="table-cell text-white/50 text-xs">{u.phone || '—'}</td>
                  <td className="table-cell">
                    <select
                      value={u.role}
                      onChange={e => updateRole(u._id, e.target.value)}
                      disabled={updating === u._id}
                      className={`input-field text-xs py-1 px-2 w-auto ${
                        u.role === 'admin' ? 'badge badge-red' : 'badge badge-blue'
                      }`}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="table-cell">
                    <button
                      onClick={() => toggleActive(u._id, u.isActive)}
                      disabled={updating === u._id}
                      className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}
                    >
                      {u.isActive ? 'Hoạt động' : 'Bị khóa'}
                    </button>
                  </td>
                  <td className="table-cell text-white/40 text-xs">
                    {u.createdAt ? format(new Date(u.createdAt), 'dd/MM/yyyy') : '—'}
                  </td>
                  <td className="table-cell text-right">
                    <button
                      onClick={() => deleteUser(u._id, u.name)}
                      disabled={updating === u._id || u.role === 'admin'}
                      className="p-1.5 rounded-lg text-red-400/50 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
            <p className="text-white/30 text-xs">Trang {page} / {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 rounded-lg text-xs text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30">Trước</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1 rounded-lg text-xs text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-30">Sau</button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
