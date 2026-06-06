package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"store/backend/config"
	"store/backend/handlers"
	"store/backend/middleware"
	"store/backend/models"
)

func main() {
	// 1. Initialize Database
	db := config.ConnectDB()

	// 2. Run Migrations
	err := db.AutoMigrate(&models.User{}, &models.Product{}, &models.ProductImage{}, &models.Order{}, &models.OrderItem{}, &models.ShippingOption{})
	if err != nil {
		log.Fatalf("AutoMigration failed: %v", err)
	}
	log.Println("Database migration completed.")

	// 3. Seed Database
	seedData()

	// 4. Initialize Router
	r := gin.Default()

	// Serve uploaded images statically
	r.Static("/uploads", "./uploads")

	// 5. CORS Middleware
	r.Use(corsMiddleware())

	// 6. Define Routes
	api := r.Group("/api")
	{
		// Public Auth
		api.POST("/auth/register", handlers.Register)
		api.POST("/auth/login", handlers.Login)

		// Authenticated user profile
		authGroup := api.Group("")
		authGroup.Use(middleware.AuthMiddleware())
		{
			authGroup.GET("/auth/me", handlers.GetMe)
			authGroup.GET("/orders/me", handlers.GetUserOrders)
		}

		// Public Products
		api.GET("/products", handlers.GetProducts)
		api.GET("/products/:id", handlers.GetProduct)

		// Public Checkout
		api.POST("/orders/checkout", handlers.CreateOrder)
		api.GET("/shipping-options", handlers.GetShippingOptions)

		// Admin restricted routes
		adminGroup := api.Group("")
		adminGroup.Use(middleware.AuthMiddleware(), middleware.AdminMiddleware())
		{
			// Admin Products
			adminGroup.POST("/products", handlers.CreateProduct)
			adminGroup.PUT("/products/:id", handlers.UpdateProduct)
			adminGroup.DELETE("/products/:id", handlers.DeleteProduct)

			// Admin Orders
			adminGroup.GET("/orders", handlers.GetAdminOrders)
			adminGroup.PUT("/orders/:id/status", handlers.UpdateOrderStatus)

			// Admin Dashboard Stats
			adminGroup.GET("/admin/stats", handlers.GetDashboardStats)

			// Admin Shipping Options
			adminGroup.PUT("/shipping-options/:key", handlers.UpdateShippingOption)

			// Admin Upload Image
			adminGroup.POST("/upload", handlers.UploadImage)
		}
	}

	// 7. Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Server running on http://localhost:%s\n", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to run server: %v", err)
	}
}

func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}

func seedData() {
	db := config.DB

	// Seed Admin User
	var adminCount int64
	db.Model(&models.User{}).Where("role = ?", "admin").Count(&adminCount)
	if adminCount == 0 {
		hashedPassword, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		admin := models.User{
			Name:         "Store Administrator",
			Email:        "admin@store.com",
			PasswordHash: string(hashedPassword),
			Role:         "admin",
		}
		db.Create(&admin)
		log.Println("Seeded admin user: admin@store.com / admin123")
	}

	// Seed Customer User
	var userCount int64
	db.Model(&models.User{}).Where("role = ?", "user").Count(&userCount)
	if userCount == 0 {
		hashedPassword, _ := bcrypt.GenerateFromPassword([]byte("user123"), bcrypt.DefaultCost)
		user := models.User{
			Name:         "John Doe",
			Email:        "user@store.com",
			PasswordHash: string(hashedPassword),
			Role:         "user",
		}
		db.Create(&user)
		log.Println("Seeded demo user: user@store.com / user123")
	}

	// Seed Products
	var productCount int64
	db.Model(&models.Product{}).Count(&productCount)
	if productCount == 0 {
		products := []models.Product{
			{
				Name:        "Premium Wireless Headphones",
				Description: "Experience audiophile-grade sound quality with active noise cancellation, 40-hour battery life, and plush leather earcups for maximum comfort.",
				Price:       299.99,
				ImageURL:    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=60",
				Stock:       25,
			},
			{
				Name:        "Minimalist Mechanical Keyboard",
				Description: "Sleek 75% mechanical keyboard with customizable RGB backlighting, hot-swappable switches, and Bluetooth multi-device connection support.",
				Price:       149.50,
				ImageURL:    "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=60",
				Stock:       15,
			},
			{
				Name:        "Smart Health Fitness Watch",
				Description: "Advanced smartwatch featuring heart rate monitoring, sleep analysis, built-in GPS, and a beautiful AMOLED always-on display.",
				Price:       199.99,
				ImageURL:    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60",
				Stock:       30,
			},
			{
				Name:        "Leather Bi-fold Wallet",
				Description: "Handcrafted full-grain leather wallet with RFID blocking technology, featuring 8 card slots and a sleek cash pocket.",
				Price:       49.00,
				ImageURL:    "https://images.unsplash.com/photo-1627124765135-5653012558bb?w=600&auto=format&fit=crop&q=60",
				Stock:       50,
			},
			{
				Name:        "Water-Resistant Commuter Backpack",
				Description: "Elegant and ergonomic backpack with a dedicated 16-inch laptop compartment, hidden security pockets, and durable water-resistant fabric.",
				Price:       89.99,
				ImageURL:    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=60",
				Stock:       12,
			},
			{
				Name:        "Stainless Steel Insulated Bottle",
				Description: "Keep your drinks ice-cold for 24 hours or piping hot for 12. Durable double-walled construction with a powder-coated matte finish.",
				Price:       34.99,
				ImageURL:    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=60",
				Stock:       8,
			},
		}

		for _, p := range products {
			db.Create(&p)
		}
		log.Println("Seeded 6 sample products.")
	}

	// Seed Shipping Options
	var shippingOptionCount int64
	db.Model(&models.ShippingOption{}).Count(&shippingOptionCount)
	if shippingOptionCount == 0 {
		db.Create(&models.ShippingOption{Key: "office", Name: "Office Delivery (Stop Desk)", Price: 4.00, Description: "Pick up at local office"})
		db.Create(&models.ShippingOption{Key: "home", Name: "Home Delivery (To the Door)", Price: 8.00, Description: "Delivered directly to door"})
		log.Println("Seeded 2 default shipping options.")
	}
}
