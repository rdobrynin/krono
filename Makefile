run:
	@make down && make up && make db-migration

up:
	@docker-compose up -d

db-migration:
	@docker exec krono-backend yarn migration:run

app_shell:
	@docker exec -it krono-backend sh

db:
	@docker exec krono-backend yarn migration:run

db-revert:
	@docker exec krono-backend yarn migration:revert

down:
	@docker-compose down --remove-orphans
