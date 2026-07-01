package com.ecommerce.productservice.config;

import com.ecommerce.productservice.model.Product;
import com.ecommerce.productservice.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final ProductRepository productRepository;

    @Autowired
    public DataInitializer(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        productRepository.deleteAll(); // Clean re-seed to ensure all categories have products
        List<Product> defaultProducts = Arrays.asList(
            new Product("p1", "AetherBook Pro 16", "Next-generation workstation with M4 Ultra processor, 64GB Unified Memory, and a stunning 120Hz Liquid Retina display.", 2499.00, "Electronics", "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=400", 12, 4.9),
            new Product("p2", "Holographic Sound Pods", "Wireless spatial audio earbuds with active adaptive noise cancellation and 40-hour high-fidelity playback capacity.", 299.99, "Electronics", "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=400", 25, 4.7),
            new Product("p3", "Obsidian Woolen Trenchcoat", "Tailored fit premium winter overcoat spun from double-faced organic merino wool. Breathable and element-resistant.", 420.00, "Clothing", "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=400", 7, 4.6),
            new Product("p4", "Gravity Knit Trainers", "Ultralight running trainers featuring 3D knit woven mesh upper support and pressure-diffusing kinetic soles.", 145.00, "Clothing", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400", 18, 4.4),
            new Product("p5", "Precision Burr Espresso Engine", "Stainless steel home espresso bar featuring digital PID thermal control and an integrated conical burr grinder.", 849.00, "Home", "https://images.unsplash.com/photo-1517256064527-09c53b2d0bc6?auto=format&fit=crop&q=80&w=400", 5, 4.8),
            new Product("p6", "Luminescent Orb Lamp", "Minimalist smart table lamp projecting customizable ambient color fields with full home automation sync.", 110.00, "Home", "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=400", 14, 4.3),
            new Product("p7", "Clean Architecture (Paperback)", "Robert C. Martin's essential guide to software structure, design patterns, and solid architecture layouts.", 39.99, "Books", "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=400", 40, 4.9),
            new Product("p8", "Designing Data-Intensive Applications", "Martin Kleppmann's comprehensive deep-dive into database internal engines, storage, and system scaling.", 48.50, "Books", "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400", 35, 4.9),
            new Product("p9", "BABA AND BABY Boy's Cotton Kurta Pyjama Set", "Premium Quality Fabric: Baba & Baby Kids Kurta Pyjama is made from high-quality fabrics that are soft, breathable, and gentle on your child's skin.", 299.00, "Clothing", "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&q=80&w=400", 15, 4.1),
            new Product("p10", "EchoWave Studio Max 360", "Hi-Res spatial audio smart speaker with room calibration and voice assistant.", 199.99, "Electronics", "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=400", 20, 4.8),
            new Product("p11", "Aether SoundBar Ultra 7.1", "Dolby Atmos Wireless Soundbar with wireless subwoofer and eARC support.", 349.00, "Electronics", "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=400", 12, 4.7),
            new Product("p12", "Aether TV Stick 4K Max", "Wi-Fi 6 Ultra HD streaming media player with ambient TV mode and voice remote.", 59.99, "Electronics", "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&q=80&w=400", 30, 4.6),
            new Product("p13", "VisionPro 65\" QLED 4K Smart TV", "Quantum Dot 120Hz display with Dolby Vision HDR and built-in streaming apps.", 899.00, "Electronics", "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&q=80&w=400", 8, 4.9),
            new Product("p14", "Aether Paperwhite E-Reader 32GB", "6.8\" glare-free 300 ppi paperwhite display with adjustable warm light and waterproof chassis.", 149.99, "Books", "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400", 25, 4.8),
            new Product("p15", "Aether Scribe Digital Notebook", "10.2\" 300 ppi paperwhite display with digital stylus pen for handwriting and reading.", 339.99, "Books", "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400", 14, 4.7),
            new Product("p16", "Atomic Habits (Audible Edition)", "James Clear's transformative audiobook on building good habits and breaking bad ones.", 24.95, "Books", "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400", 50, 4.9),
            new Product("p17", "The Psychology of Money (Audiobook)", "Timeless lessons on wealth, greed, and happiness by Morgan Housel.", 21.50, "Books", "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400", 45, 4.8),
            new Product("p18", "AetherPhone 15 Pro Max", "Titanium design with A18 Pro chip, 48MP camera system, and Action button.", 1199.00, "Electronics", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400", 10, 4.9),
            new Product("p19", "Quantum Blade Gaming Laptop", "Intel i9 14th Gen, RTX 4080 GPU, 32GB RAM, 1TB NVMe SSD.", 2199.00, "Electronics", "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=400", 6, 4.9),
            new Product("p20", "RoboClean Smart Robot Vacuum", "Lidar navigation laser mapping robot vacuum with auto-empty dust dock.", 449.00, "Home", "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&q=80&w=400", 15, 4.7),
            new Product("p21", "AirPure HEPA Smart Purifier", "Ultra-quiet air cleaner removing 99.97% of airborne particles with real-time AQI monitor.", 179.00, "Home", "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&q=80&w=400", 22, 4.6),
            new Product("p22", "Starlight Urban Denim Jacket", "Classic vintage wash slim fit denim jacket crafted from 100% organic cotton.", 89.00, "Clothing", "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&q=80&w=400", 18, 4.5),
            new Product("p23", "Executive Leather Oxford Shoes", "Hand-stitched full grain Italian leather formal dress shoes with cushioned insoles.", 165.00, "Clothing", "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&q=80&w=400", 12, 4.8),
            new Product("p24", "Silk Elegance Evening Gown", "Floor-length flowing mulberry silk satin gown with pleated waistline details.", 240.00, "Clothing", "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&q=80&w=400", 8, 4.9),
            new Product("p25", "Chic Leather Crossbody Handbag", "Genuine pebbled leather shoulder bag with gold-tone hardware and adjustable strap.", 125.00, "Clothing", "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=400", 20, 4.7)
        );
        productRepository.saveAll(defaultProducts);
        System.out.println(">>> Product catalogue successfully seeded with 25 comprehensive products across all categories!");
    }
}
