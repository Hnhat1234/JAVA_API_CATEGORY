window.GraphQL = (function () {
	'use strict';

	function request(query, variables) {
		return $.ajax({
			url: '/graphql',
			method: 'POST',
			contentType: 'application/json',
			dataType: 'json',
			data: JSON.stringify({ query: query, variables: variables || {} })
		}).then(function (res) {
			if (res && res.errors && res.errors.length) {
				throw new Error(res.errors[0].message);
			}
			return res.data;
		}, function (xhr) {
			var message = 'Không gọi được GraphQL API.';
			try {
				var body = JSON.parse(xhr.responseText);
				if (body && body.errors && body.errors.length) {
					message = body.errors[0].message;
				}
			} catch (e) {
				/* keep default message */
			}
			throw new Error(message);
		});
	}

	function esc(value) {
		return $('<div>').text(value == null ? '' : value).html();
	}

	function money(value) {
		return new Intl.NumberFormat('vi-VN').format(value || 0) + ' ₫';
	}

	function finalPrice(product) {
		var discount = Number(product.discount) || 0;
		return Number(product.unitPrice) * (100 - discount) / 100;
	}

	var alertTimer = null;

	function notify(type, message) {
		var $alert = $('#alert');
		if (!$alert.length) return;
		clearTimeout(alertTimer);
		$alert
			.removeClass('alert-success alert-danger alert-warning')
			.addClass('alert alert-' + type)
			.text(message)
			.show();
		alertTimer = setTimeout(function () { $alert.hide(); }, 4500);
	}

	return { request: request, esc: esc, money: money, finalPrice: finalPrice, notify: notify };
})();
