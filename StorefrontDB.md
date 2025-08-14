# Database Structure (User-Facing Parameters Only)

## 1. Users
- `id`
- `email`
- `password`
- `first_name`
- `last_name`
- `company` *(optional)*
- `phone_number` *(optional)*

---

## 2. Profile
- `user_id` *(FK to Users)*
- `first_name`
- `last_name`
- `company` *(optional)*
- `phone_number` *(optional)*
- `email` *(optional override)*

---

## 3. StyleQuiz
- `id`
- `user_id` *(FK to Users)*
- `question_type` *(select_one / select_all / free_response)*
- `text`
- `help_text`
- `options` *(array of values, if applicable)*
- `option_label`
- `response_field` *(for free text answers)*

---

## 4. Wishlist
- `id`
- `user_id` *(FK to Users)*
- `product_id` *(FK to ProductVariant)*

---

## 5. ProductVariant
- `id`
- `title`
- `description`
- `weight`
- `height`
- `width`
- `length`
- `availability`
- `color`
- `material`
- `price`
- `promotional_price`
- `image_url`
- `brand_name`
- `brand_description`
- `brand_logo`
- `model_url`
- `model_dimensions`

---

## 6. RoomCompatibility
- `product_id` *(FK to ProductVariant)*
- `room_type`
- `room_type_description` *(optional)*
- `room_design_style`
- `style_description` *(optional)*
- `style_images` *(array of image URLs)*

---

## 7. FurnitureGroup *(optional)*
- `id`
- `product_id` *(FK to ProductVariant)*
- `group_name` *(e.g., bundle name or integration group)*

---

## 8. ContactUs
- `id`
- `first_name`
- `last_name`
- `company` *(optional)*
- `phone_number`
- `email_address`
- `reason_for_contact` *(enum: product_question / partnership / support / order)*
- `order_id` *(optional — shown if reason is 'order')*
- `input_message`

## 9. DB Structure Table
![alt text](image.png)
