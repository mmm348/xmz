const products = [
    {
        id: 1,
        name: '新鲜西红柿',
        price: 12.99,
        description: '新鲜采摘的西红柿，富含维生素C，适合生食或烹饪。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20tomatoes%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tomato%20slices%20on%20plate&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tomato%20salad&image_size=square'
        ],
        category: '蔬菜'
    },
    {
        id: 2,
        name: '进口苹果',
        price: 19.99,
        description: '来自新西兰的进口苹果，口感脆甜，营养丰富。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20apples%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=apple%20slices%20on%20plate&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=apple%20juice&image_size=square'
        ],
        category: '水果'
    },
    {
        id: 3,
        name: '农家土鸡蛋',
        price: 29.99,
        description: '散养土鸡下的蛋，蛋黄饱满，营养丰富。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20eggs%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fried%20eggs%20on%20plate&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=scrambled%20eggs&image_size=square'
        ],
        category: '肉禽'
    },
    {
        id: 4,
        name: '新鲜三文鱼',
        price: 89.99,
        description: '挪威进口三文鱼，富含Omega-3，适合刺身或煎烤。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20salmon%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=salmon%20sashimi%20platter&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=grilled%20salmon%20fillet&image_size=square'
        ],
        category: '海鲜'
    },
    {
        id: 5,
        name: '纯牛奶',
        price: 69.99,
        description: '澳洲进口纯牛奶，营养丰富，适合全家饮用。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=milk%20cartons%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=glass%20of%20milk&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=milk%20with%20cereal&image_size=square'
        ],
        category: '乳制品'
    },
    {
        id: 6,
        name: '全麦面包',
        price: 15.99,
        description: '全麦面包，富含膳食纤维，健康营养。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=whole%20grain%20bread%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=toast%20with%20butter&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sandwich%20with%20whole%20grain%20bread&image_size=square'
        ],
        category: '烘焙'
    },
    {
        id: 7,
        name: '西兰花',
        price: 8.99,
        description: '新鲜西兰花，富含维生素和膳食纤维。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20broccoli%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=steamed%20broccoli%20on%20plate&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=broccoli%20salad&image_size=square'
        ],
        category: '蔬菜'
    },
    {
        id: 8,
        name: '草莓',
        price: 39.99,
        description: '新鲜草莓，甜度高，适合直接食用或制作甜品。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20strawberries%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=strawberry%20dessert%20with%20cream&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=strawberry%20smoothie&image_size=square'
        ],
        category: '水果'
    },
    {
        id: 9,
        name: '五花肉',
        price: 39.99,
        description: '新鲜五花肉，肥瘦相间，适合红烧肉、烤肉等。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20pork%20belly%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=braised%20pork%20belly&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=grilled%20pork%20belly%20slices&image_size=square'
        ],
        category: '肉禽'
    },
    {
        id: 10,
        name: '基围虾',
        price: 69.99,
        description: '新鲜基围虾，肉质鲜美，适合白灼、椒盐等。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20shrimp%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=boiled%20shrimp%20platter&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fried%20shrimp%20with%20garlic&image_size=square'
        ],
        category: '海鲜'
    },
    {
        id: 11,
        name: '酸奶',
        price: 29.99,
        description: '原味酸奶，富含益生菌，有助于肠道健康。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=yogurt%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=yogurt%20with%20fruits&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=yogurt%20parfait&image_size=square'
        ],
        category: '乳制品'
    },
    {
        id: 12,
        name: '蛋糕',
        price: 49.99,
        description: '新鲜蛋糕，口感细腻，适合生日、聚会等场合。',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=birthday%20cake%20in%20supermarket&image_size=square',
        relatedImages: [
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cake%20slices%20on%20plate&image_size=square',
            'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=decorated%20cake%20with%20candles&image_size=square'
        ],
        category: '烘焙'
    }
];

if (typeof module !== 'undefined' && module.exports) {
    module.exports = products;
}