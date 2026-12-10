package vn.iotstar.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;

import vn.iotstar.entity.Product;

public interface IProductService {
	List<Product> findAll();

	List<Product> findAllByOrderByUnitPriceAsc();

	List<Product> findByCategoryId(Long categoryId);

	Optional<Product> findById(Long id);

	Product save(Product entity);

	void deleteById(Long id);

	Page<Product> search(String keyword, int page, int size);

	long count();
}
