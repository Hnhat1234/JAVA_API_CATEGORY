(function () {
	'use strict';

	var G = window.GraphQL;
	var FIELDS = 'productId productName quantity unitPrice discount images description category { categoryId categoryName }';

	function thumb(product) {
		var name = product.productName || '?';
		if (product.images) {
			return '<img src="' + G.esc(product.images) + '" alt="' + G.esc(name) + '">';
		}
		return '<span>' + G.esc(name.trim().charAt(0).toUpperCase()) + '</span>';
	}

	function card(product) {
		var discount = Number(product.discount) || 0;
		var price = G.finalPrice(product);
		var oldPrice = discount > 0
			? '<span class="old-price">' + G.money(product.unitPrice) + '</span>' +
				'<span class="save">-' + G.esc(discount) + '%</span>'
			: '';
		var category = product.category
			? '<span class="badge">' + G.esc(product.category.categoryName) + '</span>'
			: '';
		return '<article class="product-card">' +
			'<div class="thumb">' + thumb(product) + '</div>' +
			'<div class="product-body">' +
				category +
				'<h3>' + G.esc(product.productName) + '</h3>' +
				'<p class="desc">' + G.esc(product.description) + '</p>' +
				'<div class="price-row"><span class="price">' + G.money(price) + '</span>' + oldPrice + '</div>' +
				'<div class="meta">Còn lại: ' + G.esc(product.quantity) + ' sản phẩm</div>' +
			'</div>' +
		'</article>';
	}

	function render($target, products, emptyMessage) {
		if (!products || !products.length) {
			$target.html('<div class="empty">' + G.esc(emptyMessage) + '</div>');
			return;
		}
		$target.html(products.map(card).join(''));
	}

	function loadPriceProducts() {
		var $target = $('#priceProducts');
		$target.html('<div class="empty">Đang tải sản phẩm...</div>');
		G.request('{ productsSortedByPrice { ' + FIELDS + ' } }')
			.then(function (data) {
				render($target, data.productsSortedByPrice, 'Chưa có sản phẩm nào.');
			}, function (error) {
				G.notify('danger', error.message);
				$target.html('<div class="empty">Không tải được sản phẩm.</div>');
			});
	}

	function loadCategories() {
		var $select = $('#categorySelect');
		G.request('{ categories { categoryId categoryName } }')
			.then(function (data) {
				var categories = data.categories || [];
				if (!categories.length) {
					$select.html('<option value="">Chưa có danh mục</option>');
					$('#categoryProducts').html('<div class="empty">Chưa có danh mục nào.</div>');
					return;
				}
				var options = categories.map(function (c) {
					return '<option value="' + G.esc(c.categoryId) + '">' + G.esc(c.categoryName) + '</option>';
				}).join('');
				$select.html(options);
				loadCategoryProducts();
			}, function (error) {
				G.notify('danger', error.message);
				$select.html('<option value="">Lỗi tải danh mục</option>');
			});
	}

	function loadCategoryProducts() {
		var categoryId = $('#categorySelect').val();
		var $target = $('#categoryProducts');
		if (!categoryId) {
			$target.html('<div class="empty">Chọn một danh mục để xem sản phẩm.</div>');
			return;
		}
		$target.html('<div class="empty">Đang tải sản phẩm...</div>');
		G.request('query($categoryId: ID!) { productsByCategory(categoryId: $categoryId) { ' + FIELDS + ' } }',
				{ categoryId: categoryId })
			.then(function (data) {
				render($target, data.productsByCategory, 'Danh mục này chưa có sản phẩm.');
			}, function (error) {
				G.notify('danger', error.message);
				$target.html('<div class="empty">Không tải được sản phẩm.</div>');
			});
	}

	$(function () {
		$('#categorySelect').on('change', loadCategoryProducts);
		$('#btnReload').on('click', function () {
			loadPriceProducts();
			loadCategoryProducts();
		});
		loadPriceProducts();
		loadCategories();
	});
})();
