package vn.iotstar.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.graphql.execution.DataFetcherExceptionResolver;
import org.springframework.graphql.execution.DataFetcherExceptionResolverAdapter;

import graphql.GraphQLError;
import graphql.schema.DataFetchingEnvironment;

@Configuration
public class GraphQlExceptionConfig {

	@Bean
	public DataFetcherExceptionResolver exceptionResolver() {
		return new DataFetcherExceptionResolverAdapter() {
			@Override
			protected GraphQLError resolveToSingleError(Throwable ex, DataFetchingEnvironment env) {
				if (ex instanceof IllegalArgumentException) {
					return GraphQLError.newError()
							.message(ex.getMessage())
							.path(env.getExecutionStepInfo().getPath())
							.build();
				}
				return null;
			}
		};
	}
}
