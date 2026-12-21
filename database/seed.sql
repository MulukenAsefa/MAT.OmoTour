INSERT INTO destinations
  (id, name, slug, category, description, region, zone, locality, latitude, longitude, featured, publication_status, main_image)
VALUES
  (1, 'Lake Chamo', 'lake-chamo', 'Lakes & rivers',
   'A broad Rift Valley lake framed by distant hills and a quiet shoreline.',
   'South Ethiopia', 'Gamo', 'Arba Minch', 5.8500000, 37.5800000, TRUE, 'published', '/images/destinations/lake-chamo.jpg'),
  (2, 'Dorze Village', 'dorze-village', 'Culture & heritage',
   'Visit the Dorze highlands for distinctive traditional architecture, weaving, and community life.',
   'South Ethiopia', 'Gamo', 'Chencha', 6.1700000, 37.5400000, TRUE, 'published', '/images/destinations/dorze-highlands.jpg'),
  (3, 'Nech Sar National Park', 'nech-sar-national-park', 'Nature & wildlife',
   'A protected landscape between the lakes, known for open grassland and wildlife.',
   'South Ethiopia', 'Gamo', 'Arba Minch', 5.9300000, 37.5700000, TRUE, 'published', '/images/destinations/nech-sar.jpg'),
  (4, 'Lake Abaya', 'lake-abaya', 'Lakes & rivers',
   'The broad Rift Valley lake seen from the highlands above, with wide open views toward its shores.',
   'South Ethiopia', 'Gamo', 'Arba Minch', 6.2000000, 37.8300000, FALSE, 'published', '/images/destinations/lake-abaya.jpg'),
  (5, 'Forty Springs', 'forty-springs', 'Lakes & rivers',
   'A green, water-rich corner of Arba Minch. The photo is a cropped view of a natural pool in the city forest, not the complete Forty Springs site.',
   'South Ethiopia', 'Gamo', 'Arba Minch', 6.0300000, 37.5500000, FALSE, 'published', '/images/destinations/forest-pool-crop.jpg'),
  (6, 'Arba Minch Natural Forest', 'arba-minch-natural-forest', 'Nature & wildlife',
   'Explore the green natural areas around Arba Minch. The cropped photo shows a natural pool in the city forest.',
   'South Ethiopia', 'Gamo', 'Arba Minch', 6.0200000, 37.5400000, FALSE, 'published', '/images/destinations/forest-pool-crop.jpg'),
  (7, 'Dorso Waterfall', 'dorso-waterfall', 'Waterfalls & nature',
   'A waterfall destination named in the Gamo highlands. The available photo is of Gur Waterfalls near Debre Libanos and is shown only as a reference.',
   'South Ethiopia', 'Gamo', 'Gamo Highlands', 6.2000000, 37.6000000, FALSE, 'published', '/images/destinations/ethiopia-waterfall-reference.jpg'),
  (8, 'Gamo Dubusha', 'gamo-dubusha', 'Culture & heritage',
   'Traditional Gamo communal gathering places are known as Dubusha. The photo shows Dorze architecture as cultural context, not a Dubusha gathering.',
   'South Ethiopia', 'Gamo', 'Gamo Zone', 6.1000000, 37.5500000, FALSE, 'published', '/images/destinations/dorze-highlands.jpg'),
  (9, 'Konso Cultural Landscape', 'konso-cultural-landscape', 'Culture & heritage',
   'A UNESCO-listed cultural landscape shaped by generations of terraced farming and settlement.',
   'South Ethiopia', 'Konso', 'Konso', 5.3400000, 37.4400000, FALSE, 'published', '/images/destinations/konso-terraces.jpg'),
  (10, 'Konso New York (Gesergiyo)', 'konso-new-york-gesergiyo', 'Mountains & landscapes',
   'Distinctive eroded rock formations near Konso, locally known as New York.',
   'South Ethiopia', 'Konso', 'Gesergiyo', 5.3000000, 37.4000000, FALSE, 'published', '/images/destinations/konso-new-york.jpg'),
  (11, 'Arba Minch Crocodile Ranch', 'arba-minch-crocodile-ranch', 'Wildlife',
   'A crocodile-focused stop in Arba Minch. The available image shows a crocodile at Lake Chamo, not inside the ranch.',
   'South Ethiopia', 'Gamo', 'Arba Minch', 6.0300000, 37.5500000, FALSE, 'published', '/images/destinations/lake-chamo-crocodile.jpg'),
  (12, 'Chencha', 'chencha', 'Mountains & landscapes',
   'Cool highland air, rolling green slopes, and welcoming village life.',
   'South Ethiopia', 'Gamo', 'Chencha', 6.2500000, 37.5700000, FALSE, 'published', '/images/destinations/chencha.jpg'),
  (13, 'Arba Minch', 'arba-minch', 'Town & culture',
   'A lively lakeside town and a natural starting point for exploring the region.',
   'South Ethiopia', 'Gamo', 'Arba Minch', 6.0300000, 37.5500000, FALSE, 'published', '/images/destinations/arba-minch.jpg')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  region = EXCLUDED.region,
  zone = EXCLUDED.zone,
  locality = EXCLUDED.locality,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  featured = EXCLUDED.featured,
  publication_status = EXCLUDED.publication_status,
  main_image = EXCLUDED.main_image;

INSERT INTO tour_packages
  (id, name, slug, category, short_description, description, duration_days,
   starting_location, ending_location, price_per_person, max_capacity, main_image, publication_status)
VALUES
  -- ETB prices are indicative conversions at the Xe mid-market rate of ETB 163.53 per USD on 2026-12-17.
  (1, 'Dorze Culture & Highlands', 'dorze-culture-highlands', 'Culture',
   'Meet the highlands through local stories, weaving traditions, and beautiful trails.',
   'A two-day introductory cultural itinerary. Confirm the final route, community arrangements, and inclusions with the local operator before travel.',
   2, 'Arba Minch', 'Arba Minch', 29436.00, 8, NULL, 'published'),
  (2, 'Lake Chamo by Boat', 'lake-chamo-by-boat', 'Nature',
   'Spend a day beside the water and take in the scale of the Rift Valley lakes.',
   'A one-day lakeside experience. Boat access and operating conditions vary; confirm arrangements before accepting bookings.',
   1, 'Arba Minch', 'Arba Minch', 15535.00, 8, NULL, 'published'),
  (3, 'Gamo Nature & Heritage', 'gamo-nature-heritage', 'Discovery',
   'A considered journey through the region’s lakes, highlands, and living culture.',
   'A four-day starter itinerary. Final daily activities, transportation, accommodation, and inclusions require local confirmation.',
   4, 'Arba Minch', 'Arba Minch', 68683.00, 8, NULL, 'published')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  short_description = EXCLUDED.short_description,
  price_per_person = EXCLUDED.price_per_person;

INSERT INTO tour_package_destinations (package_id, destination_id, sort_order)
VALUES
  (1, 2, 1),
  (2, 1, 1),
  (3, 3, 1),
  (3, 2, 2),
  (3, 1, 3)
ON CONFLICT (package_id, destination_id) DO UPDATE SET
  sort_order = EXCLUDED.sort_order;

SELECT setval(pg_get_serial_sequence('destinations', 'id'), COALESCE(MAX(id), 1), COUNT(*) > 0) FROM destinations;
SELECT setval(pg_get_serial_sequence('tour_packages', 'id'), COALESCE(MAX(id), 1), COUNT(*) > 0) FROM tour_packages;
