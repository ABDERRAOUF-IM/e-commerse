package config

import (
	"bufio"
	"log"
	"os"
	"strings"

	"github.com/glebarez/sqlite"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func LoadEnv() {
	file, err := os.Open(".env")
	if err != nil {
		// Fallback to parent directory just in case it is executed from a subdirectory
		file, err = os.Open("../.env")
		if err != nil {
			return
		}
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := scanner.Text()
		if len(line) == 0 || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) == 2 {
			key := strings.TrimSpace(parts[0])
			value := strings.TrimSpace(parts[1])
			value = strings.Trim(value, `"'`)
			os.Setenv(key, value)
		}
	}
}

func ConnectDB() *gorm.DB {
	LoadEnv()
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "postgresql://postgres:Z5TrXFeViNFOeLIp@db.ikcvtcpdvukzdskzdooo.supabase.co:5432/postgres"
	}

	log.Println("Attempting to connect to Supabase PostgreSQL database...")
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})

	if err != nil {
		log.Printf("PostgreSQL Connection Warning: %v", err)
		log.Println("Falling back to local SQLite database (store.db) for testing/development...")

		localDb, localErr := gorm.Open(sqlite.Open("store.db"), &gorm.Config{})
		if localErr != nil {
			log.Fatalf("Failed to connect to SQLite fallback: %v", localErr)
		}
		db = localDb
	} else {
		log.Println("Successfully connected to Supabase PostgreSQL database.")
	}

	DB = db
	return db
}
