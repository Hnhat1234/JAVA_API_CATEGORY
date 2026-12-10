package vn.iotstar.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import vn.iotstar.entity.Category;
import vn.iotstar.entity.Product;
import vn.iotstar.service.ICategoryService;
import vn.iotstar.service.IProductService;

@Component
public class DataInitializer implements CommandLineRunner {

	private final ICategoryService categoryService;
	private final IProductService productService;

	public DataInitializer(ICategoryService categoryService, IProductService productService) {
		this.categoryService = categoryService;
		this.productService = productService;
	}

	@Override
	public void run(String... args) {
		if (categoryService.count() > 0) {
			return;
		}

		Category phone = categoryService.save(new Category(null, "Điện thoại", "phone", null));
		Category laptop = categoryService.save(new Category(null, "Laptop", "laptop", null));
		Category accessory = categoryService.save(new Category(null, "Phụ kiện", "headphones", null));

		List<Product> products = List.of(
				product("iPhone 15 Pro Max", 20, 25990000, 0, "iPhone 15 Pro Max 256GB, Titan tự nhiên, chip A17 Pro.", phone),
				product("Samsung Galaxy S24 Ultra", 18, 22490000, 5, "Galaxy S24 Ultra 12GB/256GB, bút S-Pen, camera 200MP.", phone),
				product("Xiaomi 14", 30, 12990000, 8, "Xiaomi 14 12GB/256GB, Snapdragon 8 Gen 3, Leica.", phone),
				product("MacBook Air M3", 12, 27990000, 0, "MacBook Air 13 inch M3, 8GB/256GB, màu Midnight.", laptop),
				product("Dell XPS 13", 9, 31490000, 3, "Dell XPS 13 Plus, Intel Core i7, 16GB/512GB.", laptop),
				product("Asus ROG Strix G16", 7, 35990000, 10, "ROG Strix G16, i7-13650HX, RTX 4060, 16GB/512GB.", laptop),
				product("AirPods Pro 2", 40, 5990000, 0, "Tai nghe AirPods Pro thế hệ 2, chống ồn chủ động.", accessory),
				product("Chuột Logitech MX Master 3S", 55, 2490000, 12, "Chuột không dây MX Master 3S, cảm biến 8000 DPI.", accessory),
				product("Bàn phím Keychron K8", 25, 2190000, 6, "Bàn phím cơ không dây Keychron K8, hotswap.", accessory));

		products.forEach(productService::save);
	}

	private Product product(String name, int quantity, double unitPrice, double discount, String description,
			Category category) {
		Product product = new Product();
		product.setProductName(name);
		product.setQuantity(quantity);
		product.setUnitPrice(unitPrice);
		product.setDiscount(discount);
		product.setDescription(description);
		product.setImages("");
		product.setStatus((short) 1);
		product.setCategory(category);
		return product;
	}
}
