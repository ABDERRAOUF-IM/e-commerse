package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"store/backend/config"
	"store/backend/models"
)

type UpdateShippingInput struct {
	Price float64 `json:"price" binding:"required"`
}

func GetShippingOptions(c *gin.Context) {
	var options []models.ShippingOption
	if err := config.DB.Find(&options).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch shipping options"})
		return
	}
	c.JSON(http.StatusOK, options)
}

func UpdateShippingOption(c *gin.Context) {
	key := c.Param("key")
	var input UpdateShippingInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var option models.ShippingOption
	if err := config.DB.Where("key = ?", key).First(&option).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Shipping option not found"})
		return
	}

	option.Price = input.Price
	if err := config.DB.Save(&option).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update shipping price"})
		return
	}

	c.JSON(http.StatusOK, option)
}
