(function () {
	'use strict';

	var G = window.GraphQL;
	var state = { page: 0, size: 5, search: '', totalPages: 0, editingId: null };

	function renderRows(categories) {
		if (!categories || !categories.length) {
			$('#tbody').html('<tr><td colspan="4" class="empty">Không tìm thấy danh mục nào.</td></tr>');
			return;
		}
		var rows = categories.map(function (c) {
			return '<tr>' +
				'<td class="mono">' + G.esc(c.categoryId) + '</td>' +
				'<td>' + G.esc(c.categoryName) + '</td>' +
				'<td><code>' + G.esc(c.icon || '—') + '</code></td>' +
				'<td class="actions">' +
					'<button type="button" class="btn btn-sm btn-edit" data-id="' + G.esc(c.categoryId) + '">Sửa</button>' +
					'<button type="button" class="btn btn-sm btn-danger" data-id="' + G.esc(c.categoryId) + '">Xóa</button>' +
				'</td>' +
			'</tr>';
		}).join('');
		$('#tbody').html(rows);
	}

	function renderPagination(result) {
		state.totalPages = result.totalPages;
		if (!result.totalPages) {
			$('#pagination').empty();
			return;
		}
		var html = '<button class="page-btn" type="button" data-page="prev"' + (result.page <= 0 ? ' disabled' : '') + '>‹ Trước</button>';
		for (var i = 0; i < result.totalPages; i++) {
			html += '<button class="page-btn' + (i === result.page ? ' active' : '') + '" type="button" data-page="' + i + '">' + (i + 1) + '</button>';
		}
		html += '<button class="page-btn" type="button" data-page="next"' + (result.page >= result.totalPages - 1 ? ' disabled' : '') + '>Sau ›</button>';
		html += '<span class="page-info">' + G.esc(result.totalElements) + ' danh mục</span>';
		$('#pagination').html(html);
	}

	function loadPage() {
		$('#tbody').html('<tr><td colspan="4" class="empty">Đang tải...</td></tr>');
		G.request('query($search: String, $page: Int, $size: Int) {' +
			' categoriesPage(search: $search, page: $page, size: $size) { content { categoryId categoryName icon } page size totalElements totalPages } }',
			{ search: state.search || null, page: state.page, size: state.size })
			.then(function (data) {
				var result = data.categoriesPage;
				if (result.totalPages > 0 && state.page >= result.totalPages) {
					state.page = result.totalPages - 1;
					loadPage();
					return;
				}
				$('#summary').text(state.search
					? 'Kết quả cho "' + state.search + '"'
					: 'Tổng cộng ' + result.totalElements + ' danh mục');
				renderRows(result.content);
				renderPagination(result);
			}, function (error) {
				G.notify('danger', error.message);
				$('#tbody').html('<tr><td colspan="4" class="empty">Không tải được danh mục.</td></tr>');
			});
	}

	function resetForm() {
		state.editingId = null;
		$('#categoryForm')[0].reset();
		$('#formTitle').text('Thêm danh mục mới');
		$('#btnSubmit').text('Thêm mới');
		$('#btnCancel').hide();
	}

	function startEdit(id) {
		G.request('query($categoryId: ID!) { category(categoryId: $categoryId) { categoryId categoryName icon } }',
				{ categoryId: id })
			.then(function (data) {
				var c = data.category;
				if (!c) {
					G.notify('warning', 'Không tìm thấy danh mục.');
					return;
				}
				state.editingId = c.categoryId;
				$('#categoryName').val(c.categoryName);
				$('#icon').val(c.icon || '');
				$('#formTitle').text('Cập nhật danh mục #' + c.categoryId);
				$('#btnSubmit').text('Cập nhật');
				$('#btnCancel').show();
				$('html, body').animate({ scrollTop: 0 }, 200);
				$('#categoryName').trigger('focus');
			}, function (error) {
				G.notify('danger', error.message);
			});
	}

	function removeCategory(id) {
		if (!window.confirm('Xóa danh mục #' + id + '? Các sản phẩm thuộc danh mục cũng sẽ bị xóa.')) return;
		G.request('mutation($categoryId: ID!) { deleteCategory(categoryId: $categoryId) }', { categoryId: id })
			.then(function () {
				G.notify('success', 'Đã xóa danh mục.');
				if (String(state.editingId) === String(id)) resetForm();
				loadPage();
			}, function (error) {
				G.notify('danger', error.message);
			});
	}

	function submitForm(event) {
		event.preventDefault();
		var input = {
			categoryName: $.trim($('#categoryName').val()),
			icon: $.trim($('#icon').val())
		};
		if (!input.categoryName) {
			G.notify('warning', 'Vui lòng nhập tên danh mục.');
			return;
		}

		var isEdit = state.editingId != null;
		var query = isEdit
			? 'mutation($categoryId: ID!, $input: CategoryInput!) { updateCategory(categoryId: $categoryId, input: $input) { categoryId } }'
			: 'mutation($input: CategoryInput!) { createCategory(input: $input) { categoryId } }';
		var variables = isEdit ? { categoryId: state.editingId, input: input } : { input: input };

		$('#btnSubmit').prop('disabled', true);
		G.request(query, variables)
			.then(function () {
				G.notify('success', isEdit ? 'Cập nhật danh mục thành công.' : 'Thêm danh mục thành công.');
				resetForm();
				loadPage();
			}, function (error) {
				G.notify('danger', error.message);
			})
			.then(function () {
				$('#btnSubmit').prop('disabled', false);
			});
	}

	$(function () {
		loadPage();

		$('#categoryForm').on('submit', submitForm);
		$('#btnCancel').on('click', resetForm);
		$('#btnRefresh').on('click', function () {
			$('#search').val('');
			state.search = '';
			state.page = 0;
			loadPage();
		});
		$('#btnSearch').on('click', function () {
			state.search = $.trim($('#search').val());
			state.page = 0;
			loadPage();
		});
		$('#search').on('keydown', function (event) {
			if (event.key === 'Enter') {
				event.preventDefault();
				$('#btnSearch').trigger('click');
			}
		});
		$('#pagination').on('click', '.page-btn', function () {
			var target = $(this).data('page');
			if (target === 'prev') {
				state.page = Math.max(0, state.page - 1);
			} else if (target === 'next') {
				state.page = Math.min(state.totalPages - 1, state.page + 1);
			} else {
				state.page = Number(target);
			}
			loadPage();
		});
		$('#tbody').on('click', '.btn-edit', function () { startEdit($(this).data('id')); });
		$('#tbody').on('click', '.btn-danger', function () { removeCategory($(this).data('id')); });
	});
})();
