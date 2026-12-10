package vn.iotstar.service;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import vn.iotstar.entity.Product;
import vn.iotstar.repository.ProductRepository;

@Service
public class ProductServiceImpl implements IProductService {

	private final ProductRepository productRepository;

	public ProductServiceImpl(ProductRepository productRepository) {
		this.productRepository = productRepository;
	}

	@Override
	public List<Product> findAll() {
		return productRepository.findAll();
	}

	@Override
	public List<Product> findAllByOrderByUnitPriceAsc() {
		return productRepository.findAllByOrderByUnitPriceAsc();
	}

	@Override
	public List<Product> findByCategoryId(Long categoryId) {
		return productRepository.findByCategory_CategoryIdOrderByUnitPriceAsc(categoryId);
	}

	@Override
	public Optional<Product> findById(Long id) {
		return productRepository.findById(id);
	}

	@Override
	public Product save(Product entity) {
		if (entity.getCreateDate() == null) {
			entity.setCreateDate(new Date());
		}
		return productRepository.save(entity);
	}

	@Override
	public void deleteById(Long id) {
		productRepository.deleteById(id);
	}

	@Override
	public Page<Product> search(String keyword, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("productId").ascending());
		if (!StringUtils.hasText(keyword)) {
			return productRepository.findAll(pageable);
		}
		return productRepository.findByProductNameContainingIgnoreCase(keyword.trim(), pageable);
	}

	@Override
	public long count() {
		return productRepository.count();
	}
}
