<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html lang="vi">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Quản lý Category</title>
	<style>
		:root {
			--bg: #f4f6fb;
			--card: #ffffff;
			--text: #1f2937;
			--muted: #6b7280;
			--brand: #2563eb;
			--brand-dark: #1d4ed8;
			--border: #e5e7eb;
			--radius: 12px;
		}
		* { box-sizing: border-box; }
		body {
			margin: 0;
			font-family: "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif;
			background: radial-gradient(circle at top left, #e8efff, transparent 40%), var(--bg);
			color: var(--text);
		}
		.wrap { max-width: 1000px; margin: 0 auto; padding: 32px 20px 64px; }
		.page-head h1 { margin: 0 0 6px; font-size: 26px; }
		.page-head h1 span { color: var(--brand); font-weight: 600; }
		.page-head .sub { margin: 0 0 24px; color: var(--muted); font-size: 14px; }
		code { background: #eef2ff; color: #3730a3; padding: 1px 6px; border-radius: 6px; font-size: 12px; }
		.card {
			background: var(--card);
			border: 1px solid var(--border);
			border-radius: var(--radius);
			box-shadow: 0 6px 24px rgba(15, 23, 42, .06);
			padding: 20px;
			margin-bottom: 20px;
		}
		h2 { font-size: 16px; margin: 0 0 16px; }
		.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
		.field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; color: #374151; }
		.field input {
			padding: 10px 12px; border: 1px solid var(--border); border-radius: 9px;
			font-size: 14px; background: #fff; outline: none; transition: .15s;
		}
		.field input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px rgba(37, 99, 235, .15); }
		.hint { color: var(--muted); font-size: 12px; margin: 12px 0 0; }
		.form-actions { display: flex; gap: 10px; margin-top: 16px; }
		.btn {
			border: 0; border-radius: 9px; padding: 10px 18px;
			font-size: 14px; font-weight: 600; cursor: pointer; transition: .15s;
		}
		.btn-primary { background: var(--brand); color: #fff; }
		.btn-primary:hover { background: var(--brand-dark); }
		.btn-primary:disabled { opacity: .6; cursor: not-allowed; }
		.btn-ghost { background: #eef2f7; color: #334155; }
		.btn-ghost:hover { background: #e2e8f0; }
		.btn-sm { padding: 6px 12px; font-size: 12px; border-radius: 7px; }
		.btn-edit { background: #e0e7ff; color: #3730a3; margin-right: 6px; }
		.btn-edit:hover { background: #c7d2fe; }
		.btn-danger { background: #fee2e2; color: #b91c1c; }
		.btn-danger:hover { background: #fecaca; }
		.alert {
			padding: 12px 14px; border-radius: 10px; font-size: 14px;
			margin-bottom: 16px; border: 1px solid transparent;
		}
		.alert-success { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
		.alert-danger { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
		.alert-warning { background: #fffbeb; color: #b45309; border-color: #fde68a; }
		.table-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
		.table-head h2 { margin: 0; }
		.table-wrap { overflow-x: auto; }
		table { width: 100%; border-collapse: collapse; font-size: 14px; }
		th {
			text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: .04em;
			color: var(--muted); padding: 10px 12px; border-bottom: 2px solid var(--border);
		}
		td { padding: 12px; border-bottom: 1px solid var(--border); vertical-align: middle; }
		tbody tr:hover { background: #f8fafc; }
		td.actions { white-space: nowrap; }
		td.mono { font-variant-numeric: tabular-nums; color: var(--muted); }
		.empty { text-align: center; color: var(--muted); padding: 28px 0 !important; }
		.loading { margin-top: 10px; font-size: 13px; color: var(--muted); }
		@media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
	</style>
</head>
<body>
<div class="wrap">
	<header class="page-head">
		<h1>Quản lý danh mục <span>Category</span></h1>
		<p class="sub">CRUD qua API <code>/api/category</code></p>
	</header>

	<div id="alert" class="alert" style="display:none"></div>

	<section class="card">
		<h2 id="formTitle">Thêm danh mục mới</h2>
		<form id="categoryForm" autocomplete="off">
			<input type="hidden" id="categoryId">
			<div class="grid">
				<label class="field">
					<span>Tên danh mục</span>
					<input id="categoryName" type="text" placeholder="Ví dụ: Điện thoại" required>
				</label>
				<label class="field">
					<span>Icon (ảnh)</span>
					<input id="icon" type="file" accept="image/*">
				</label>
			</div>
			<p class="hint">Icon hiện tại: <code id="currentIcon">—</code></p>
			<div class="form-actions">
				<button id="btnSubmit" class="btn btn-primary" type="submit">Thêm mới</button>
				<button id="btnCancel" class="btn btn-ghost" type="button" style="display:none">Hủy</button>
			</div>
		</form>
	</section>

	<section class="card">
		<div class="table-head">
			<h2>Danh sách danh mục</h2>
			<button id="btnRefresh" class="btn btn-ghost btn-sm" type="button">Làm mới</button>
		</div>
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th style="width:70px">ID</th>
						<th>Tên danh mục</th>
						<th>Icon</th>
						<th style="width:160px">Thao tác</th>
					</tr>
				</thead>
				<tbody id="tbody">
					<tr><td colspan="4" class="empty">Đang tải...</td></tr>
				</tbody>
			</table>
		</div>
		<div id="loading" class="loading" style="display:none">Đang tải...</div>
	</section>
</div>

<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script>
	(function () {
		'use strict';

		var API = 'api/category';
		var categories = [];
		var editingId = null;
		var alertTimer = null;

		function esc(value) {
			return $('<div>').text(value == null ? '' : value).html();
		}

		function notify(type, message) {
			clearTimeout(alertTimer);
			$('#alert')
				.removeClass('alert-success alert-danger alert-warning')
				.addClass('alert alert-' + type)
				.text(message)
				.show();
			alertTimer = setTimeout(function () { $('#alert').hide(); }, 4500);
		}

		function apiError(xhr, fallback) {
			var message = fallback || 'Có lỗi xảy ra.';
			if (xhr.responseJSON && xhr.responseJSON.message) {
				message = xhr.responseJSON.message;
			} else if (xhr.responseText) {
				try {
					var parsed = JSON.parse(xhr.responseText);
					message = parsed.message || message;
				} catch (e) {
					message = xhr.responseText;
				}
			}
			notify('danger', message);
		}

		function findCategory(id) {
			for (var i = 0; i < categories.length; i++) {
				if (String(categories[i].categoryId) === String(id)) return categories[i];
			}
			return null;
		}

		function renderTable() {
			if (!categories.length) {
				$('#tbody').html('<tr><td colspan="4" class="empty">Chưa có danh mục nào.</td></tr>');
				return;
			}
			var rows = categories.map(function (c) {
				return '<tr>' +
					'<td class="mono">' + esc(c.categoryId) + '</td>' +
					'<td>' + esc(c.categoryName) + '</td>' +
					'<td><code>' + esc(c.icon || '—') + '</code></td>' +
					'<td class="actions">' +
						'<button type="button" class="btn btn-sm btn-edit" data-id="' + esc(c.categoryId) + '">Sửa</button>' +
						'<button type="button" class="btn btn-sm btn-danger" data-id="' + esc(c.categoryId) + '">Xóa</button>' +
					'</td>' +
				'</tr>';
			}).join('');
			$('#tbody').html(rows);
		}

		function loadCategories() {
			$('#loading').show();
			$.ajax({ url: API, method: 'GET', dataType: 'json' })
				.done(function (res) {
					categories = (res && res.body) ? res.body : [];
					renderTable();
				})
				.fail(function (xhr) { apiError(xhr, 'Không tải được danh sách danh mục.'); })
				.always(function () { $('#loading').hide(); });
		}

		function resetForm() {
			editingId = null;
			$('#categoryForm')[0].reset();
			$('#categoryId').val('');
			$('#currentIcon').text('—');
			$('#formTitle').text('Thêm danh mục mới');
			$('#btnSubmit').text('Thêm mới');
			$('#btnCancel').hide();
		}

		function startEdit(id) {
			$.ajax({ url: API + '/getCategory', method: 'POST', data: { id: id }, dataType: 'json' })
				.done(function (res) {
					if (!res || !res.status || !res.body) {
						notify('warning', (res && res.message) || 'Không tìm thấy danh mục.');
						return;
					}
					var c = res.body;
					editingId = c.categoryId;
					$('#categoryId').val(c.categoryId);
					$('#categoryName').val(c.categoryName);
					$('#icon').val('');
					$('#currentIcon').text(c.icon || '—');
					$('#formTitle').text('Cập nhật danh mục #' + c.categoryId);
					$('#btnSubmit').text('Cập nhật');
					$('#btnCancel').show();
					$('html, body').animate({ scrollTop: 0 }, 200);
					$('#categoryName').trigger('focus');
				})
				.fail(function (xhr) { apiError(xhr, 'Không tải được danh mục.'); });
		}

		function removeCategory(id) {
			var c = findCategory(id);
			var label = c ? c.categoryName : ('#' + id);
			if (!window.confirm('Xóa danh mục "' + label + '"?')) return;

			$.ajax({
				url: API + '/deleteCategory?categoryId=' + encodeURIComponent(id),
				method: 'DELETE',
				dataType: 'json'
			})
				.done(function (res) {
					if (res && res.status) {
						notify('success', res.message || 'Đã xóa danh mục.');
						if (String(editingId) === String(id)) resetForm();
						loadCategories();
					} else {
						notify('warning', (res && res.message) || 'Xóa thất bại.');
					}
				})
				.fail(function (xhr) { apiError(xhr, 'Xóa thất bại.'); });
		}

		function buildFormData() {
			var fd = new FormData();
			var file = $('#icon')[0].files && $('#icon')[0].files[0];
			if (file) {
				fd.append('icon', file);
			} else {
				fd.append('icon', new Blob([]), 'empty.png');
			}
			fd.append('categoryName', $.trim($('#categoryName').val()));
			if (editingId != null) {
				fd.append('categoryId', editingId);
			}
			return fd;
		}

		$('#categoryForm').on('submit', function (event) {
			event.preventDefault();
			if (!$.trim($('#categoryName').val())) {
				notify('warning', 'Vui lòng nhập tên danh mục.');
				return;
			}

			var isEdit = editingId != null;
			var $submit = $('#btnSubmit').prop('disabled', true);

			$.ajax({
				url: API + (isEdit ? '/updateCategory' : '/addCategory'),
				method: isEdit ? 'PUT' : 'POST',
				data: buildFormData(),
				processData: false,
				contentType: false,
				dataType: 'json'
			})
				.done(function (res) {
					if (res && res.status) {
						notify('success', res.message || (isEdit ? 'Cập nhật thành công.' : 'Thêm mới thành công.'));
						resetForm();
						loadCategories();
					} else {
						notify('warning', (res && res.message) || 'Lưu thất bại.');
					}
				})
				.fail(function (xhr) { apiError(xhr, isEdit ? 'Cập nhật thất bại.' : 'Thêm mới thất bại.'); })
				.always(function () { $submit.prop('disabled', false); });
		});

		$('#btnCancel').on('click', resetForm);
		$('#btnRefresh').on('click', loadCategories);
		$('#tbody').on('click', '.btn-edit', function () { startEdit($(this).data('id')); });
		$('#tbody').on('click', '.btn-danger', function () { removeCategory($(this).data('id')); });

		loadCategories();
	})();
</script>
</body>
</html>
