(function () {
	'use strict';

	var G = window.GraphQL;
	var FIELDS = 'productId productName quantity unitPrice discount images description status category { categoryId categoryName }';
	var state = { page: 0, size: 5, search: '', totalPages: 0, editingId: null };

	function fillCategories(categories, selectedId) {
		var options = categories.map(function (c) {
			return '<option value="' + G.esc(c.categoryId) + '">' + G.esc(c.categoryName) + '</option>';
		}).join('');
		$('#categoryId').html(options);
		if (selectedId != null) {
			$('#categoryId').val(String(selectedId));
		}
	}

	function loadCategories() {
		return G.request('{ categories { categoryId categoryName } }')
			.then(function (data) {
				fillCategories(data.categories || []);
			});
	}

	function renderRows(products) {
		if (!products || !products.length) {
			$('#tbody').html('<tr><td colspan="8" class="empty">Không tìm thấy sản phẩm nào.</td></tr>');
			return;
		}
		var rows = products.map(function (p) {
			var status = Number(p.status) === 1
				? '<span class="badge-status badge-on">Đang bán</span>'
				: '<span class="badge-status badge-off">Ngừng bán</span>';
			var discount = Number(p.discount) > 0 ? p.discount + '%' : '—';
			return '<tr>' +
				'<td class="mono">' + G.esc(p.productId) + '</td>' +
				'<td>' + G.esc(p.productName) + '</td>' +
				'<td>' + (p.category ? '<span class="badge">' + G.esc(p.category.categoryName) + '</span>' : '—') + '</td>' +
				'<td><span class="price">' + G.money(G.finalPrice(p)) + '</span></td>' +
				'<td class="mono">' + G.esc(p.quantity) + '</td>' +
				'<td class="mono">' + G.esc(discount) + '</td>' +
				'<td>' + status + '</td>' +
				'<td class="actions">' +
					'<button type="button" class="btn btn-sm btn-edit" data-id="' + G.esc(p.productId) + '">Sửa</button>' +
					'<button type="button" class="btn btn-sm btn-danger" data-id="' + G.esc(p.productId) + '">Xóa</button>' +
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
		html += '<span class="page-info">' + G.esc(result.totalElements) + ' sản phẩm</span>';
		$('#pagination').html(html);
	}

	function loadPage() {
		$('#tbody').html('<tr><td colspan="8" class="empty">Đang tải...</td></tr>');
		G.request('query($search: String, $page: Int, $size: Int) {' +
			' productsPage(search: $search, page: $page, size: $size) { content { ' + FIELDS + ' } page size totalElements totalPages } }',
			{ search: state.search || null, page: state.page, size: state.size })
			.then(function (data) {
				var result = data.productsPage;
				if (result.totalPages > 0 && state.page >= result.totalPages) {
					state.page = result.totalPages - 1;
					loadPage();
					return;
				}
				$('#summary').text(state.search
					? 'Kết quả cho "' + state.search + '"'
					: 'Tổng cộng ' + result.totalElements + ' sản phẩm');
				renderRows(result.content);
				renderPagination(result);
			}, function (error) {
				G.notify('danger', error.message);
				$('#tbody').html('<tr><td colspan="8" class="empty">Không tải được sản phẩm.</td></tr>');
			});
	}

	function resetForm() {
		state.editingId = null;
		$('#productForm')[0].reset();
		$('#discount').val(0);
		$('#status').val('1');
		$('#formTitle').text('Thêm sản phẩm mới');
		$('#btnSubmit').text('Thêm mới');
		$('#btnCancel').hide();
	}

	function startEdit(id) {
		G.request('query($productId: ID!) { product(productId: $productId) { ' + FIELDS + ' } }', { productId: id })
			.then(function (data) {
				var p = data.product;
				if (!p) {
					G.notify('warning', 'Không tìm thấy sản phẩm.');
					return;
				}
				state.editingId = p.productId;
				$('#productName').val(p.productName);
				$('#quantity').val(p.quantity);
				$('#unitPrice').val(p.unitPrice);
				$('#discount').val(p.discount);
				$('#images').val(p.images || '');
				$('#description').val(p.description);
				$('#status').val(String(p.status));
				if (p.category) {
					$('#categoryId').val(String(p.category.categoryId));
				}
				$('#formTitle').text('Cập nhật sản phẩm #' + p.productId);
				$('#btnSubmit').text('Cập nhật');
				$('#btnCancel').show();
				$('html, body').animate({ scrollTop: 0 }, 200);
				$('#productName').trigger('focus');
			}, function (error) {
				G.notify('danger', error.message);
			});
	}

	function removeProduct(id) {
		if (!window.confirm('Xóa sản phẩm #' + id + '?')) return;
		G.request('mutation($productId: ID!) { deleteProduct(productId: $productId) }', { productId: id })
			.then(function () {
				G.notify('success', 'Đã xóa sản phẩm.');
				if (String(state.editingId) === String(id)) resetForm();
				loadPage();
			}, function (error) {
				G.notify('danger', error.message);
			});
	}

	function submitForm(event) {
		event.preventDefault();
		var input = {
			productName: $.trim($('#productName').val()),
			quantity: parseInt($('#quantity').val(), 10),
			unitPrice: parseFloat($('#unitPrice').val()),
			images: $.trim($('#images').val()),
			description: $.trim($('#description').val()),
			discount: parseFloat($('#discount').val() || '0'),
			status: parseInt($('#status').val(), 10),
			categoryId: $('#categoryId').val()
		};
		if (!input.productName || !input.categoryId) {
			G.notify('warning', 'Vui lòng nhập tên sản phẩm và chọn danh mục.');
			return;
		}
		if (!(input.unitPrice >= 0) || !(input.quantity >= 0)) {
			G.notify('warning', 'Giá và số lượng phải là số không âm.');
			return;
		}

		var isEdit = state.editingId != null;
		var query = isEdit
			? 'mutation($productId: ID!, $input: ProductInput!) { updateProduct(productId: $productId, input: $input) { productId } }'
			: 'mutation($input: ProductInput!) { createProduct(input: $input) { productId } }';
		var variables = isEdit ? { productId: state.editingId, input: input } : { input: input };

		$('#btnSubmit').prop('disabled', true);
		G.request(query, variables)
			.then(function () {
				G.notify('success', isEdit ? 'Cập nhật sản phẩm thành công.' : 'Thêm sản phẩm thành công.');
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
		loadCategories().then(loadPage, function (error) {
			G.notify('danger', error.message);
		});

		$('#productForm').on('submit', submitForm);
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
		$('#tbody').on('click', '.btn-danger', function () { removeProduct($(this).data('id')); });
	});
})();
