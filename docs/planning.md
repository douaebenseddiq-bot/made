# MADE: Phase 1 planning (proposed)

## Problem and objective
Independent creators need a curated place to present original work; customers need an easy way to discover it.

## Roles (first version)
- Customer: browses, searches, saves and simulates a purchase.
- Creator: appears through a public profile (no login or dashboard).
- Administrator: later.

## Requirements
- R1 Homepage shows featured products and creators.
- R2 Catalog supports search, category filter and sorting.
- R3 Each product and creator has a detail page.
- R4 Wishlist and cart survive a reload.
- R5 Checkout is clearly labelled as simulated.
- R6 Pages work on phones and by keyboard.
- R7 Empty, loading, success and error states are handled.

## Sitemap
index.html, catalog.html, product.html?id=, creator.html?id=,
signup.html, login.html, profile.html, cart.html, checkout.html, orders.html (also confirmation)

## User journeys
- Buy: Home > Catalog > Product > Cart > Checkout > Orders (confirmation)
- Discover: Home > Creator > Product > Wishlist
- Failures: no results, unknown id, out of stock, empty cart, invalid form

## Data model (prices in euro cents)
- Category: id, name
- Creator: id, name, bio, image
- Product: id, name, description, price, categoryId, creatorId, images, stock, tags, featured
- CartItem: productId, quantity
- Wishlist: product ids
- Order: id, items (productId, quantity, unitPrice), total, date

## Folders
css/ (tokens, base, components, pages), js/ (data, services, components, pages), assets/, docs/
