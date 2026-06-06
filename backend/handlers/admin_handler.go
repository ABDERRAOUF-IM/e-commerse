package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"store/backend/config"
	"store/backend/models"
)

type DashboardStats struct {
	TotalSales    float64          `json:"total_sales"`
	TotalOrders   int64            `json:"total_orders"`
	TotalProducts int64            `json:"total_products"`
	TotalUsers    int64            `json:"total_users"`
	RecentOrders  []models.Order   `json:"recent_orders"`
	LowStockItems []models.Product `json:"low_stock_items"`
}

func GetDashboardStats(c *gin.Context) {
	var totalSales float64
	var totalOrders int64
	var totalProducts int64
	var totalUsers int64

	// Total Sales
	config.DB.Model(&models.Order{}).Where("status != 'cancelled'").Select("COALESCE(SUM(total_amount), 0)").Row().Scan(&totalSales)

	// Total Orders
	config.DB.Model(&models.Order{}).Count(&totalOrders)

	// Total Products
	config.DB.Model(&models.Product{}).Count(&totalProducts)

	// Total Users
	config.DB.Model(&models.User{}).Where("role = 'user'").Count(&totalUsers)

	// Recent 5 Orders
	var recentOrders []models.Order
	config.DB.Preload("OrderItems.Product").Order("created_at desc").Limit(5).Find(&recentOrders)

	// Low stock products
	var lowStockItems []models.Product
	config.DB.Where("stock <= ?", 5).Limit(5).Find(&lowStockItems)

	c.JSON(http.StatusOK, DashboardStats{
		TotalSales:    totalSales,
		TotalOrders:   totalOrders,
		TotalProducts: totalProducts,
		TotalUsers:    totalUsers,
		RecentOrders:  recentOrders,
		LowStockItems: lowStockItems,
	})
}
