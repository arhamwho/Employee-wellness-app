const mongoose = require('mongoose');
const connectDB = require('./db');
const User = require('./models/User');
const Question = require('./models/Question');
const Challenge = require('./models/Challenge');
const Activity = require('./models/Activity');
const Resource = require('./models/Resource');
const Session = require('./models/Session');
const Reward = require('./models/Reward');
require('dotenv').config();

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await User.deleteMany({});
    // await Question.deleteMany({});
    // await Challenge.deleteMany({});
    // await Activity.deleteMany({});
    // await Resource.deleteMany({});
    // await Session.deleteMany({});
    // await Reward.deleteMany({});
    // console.log('✅ Cleared existing data');

    // Seed GAD-7 Questions
    const gadQuestions = [
      { text: 'Feeling nervous, anxious, or on edge', type: 'GAD-7', is_active: true },
      { text: 'Not being able to stop or control worrying', type: 'GAD-7', is_active: true },
      { text: 'Worrying too much about different things', type: 'GAD-7', is_active: true },
      { text: 'Trouble relaxing', type: 'GAD-7', is_active: true },
      { text: 'Being so restless that it is hard to sit still', type: 'GAD-7', is_active: true },
      { text: 'Becoming easily annoyed or irritable', type: 'GAD-7', is_active: true },
      { text: 'Feeling afraid, as if something awful might happen', type: 'GAD-7', is_active: true }
    ];

    for (const q of gadQuestions) {
      const existing = await Question.findOne({ text: q.text, type: q.type });
      if (!existing) {
        await Question.create(q);
        console.log(`✅ Created GAD-7 question: ${q.text}`);
      }
    }

    // Seed PHQ-9 Questions
    const phqQuestions = [
      { text: 'Little interest or pleasure in doing things', type: 'PHQ-9', is_active: true },
      { text: 'Feeling down, depressed, or hopeless', type: 'PHQ-9', is_active: true },
      { text: 'Trouble falling or staying asleep, or sleeping too much', type: 'PHQ-9', is_active: true },
      { text: 'Feeling tired or having little energy', type: 'PHQ-9', is_active: true },
      { text: 'Poor appetite or overeating', type: 'PHQ-9', is_active: true },
      { text: 'Feeling bad about yourself or that you are a failure', type: 'PHQ-9', is_active: true },
      { text: 'Trouble concentrating on things', type: 'PHQ-9', is_active: true },
      { text: 'Moving or speaking so slowly that other people could have noticed', type: 'PHQ-9', is_active: true },
      { text: 'Thoughts that you would be better off dead', type: 'PHQ-9', is_active: true }
    ];

    for (const q of phqQuestions) {
      const existing = await Question.findOne({ text: q.text, type: q.type });
      if (!existing) {
        await Question.create(q);
        console.log(`✅ Created PHQ-9 question: ${q.text}`);
      }
    }

    // Seed Sample Challenges
    const challenges = [
      {
        title: '10K Steps Challenge',
        description: 'Walk 10,000 steps every day for 30 days',
        type: 'steps',
        target_value: 10000,
        start_date: new Date(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        points_reward: 500,
        is_active: true
      },
      {
        title: 'Daily Meditation',
        description: 'Meditate for 10 minutes daily',
        type: 'meditation',
        target_value: 10,
        start_date: new Date(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        points_reward: 300,
        is_active: true
      },
      {
        title: 'Hydration Hero',
        description: 'Drink 8 glasses of water daily',
        type: 'water',
        target_value: 8,
        start_date: new Date(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        points_reward: 200,
        is_active: true
      }
    ];

    for (const challenge of challenges) {
      const existing = await Challenge.findOne({ title: challenge.title });
      if (!existing) {
        await Challenge.create(challenge);
        console.log(`✅ Created challenge: ${challenge.title}`);
      }
    }

    // Seed Sample Resources
    const resources = [
      {
        title: 'Understanding Anxiety: A Complete Guide',
        description: 'Learn about anxiety disorders, their symptoms, causes, and effective coping strategies. This comprehensive guide helps you understand anxiety and provides practical tips for management.',
        type: 'article',
        category: 'mental-health',
        content_url: 'https://www.apa.org/topics/anxiety',
        author: 'American Psychological Association',
        duration: 15,
        tags: ['anxiety', 'mental-health', 'wellness', 'coping'],
        is_featured: true,
        is_active: true
      },
      {
        title: '10-Minute Morning Meditation',
        description: 'Start your day with peace and clarity. This guided meditation helps reduce stress and improve focus for the day ahead.',
        type: 'video',
        category: 'stress-management',
        content_url: 'https://www.youtube.com/watch?v=ZToicYcHIOU',
        author: 'Mindfulness Coach',
        duration: 10,
        tags: ['meditation', 'mindfulness', 'morning', 'stress-relief'],
        is_featured: true,
        is_active: true
      },
      {
        title: 'The Science of Sleep: Why It Matters',
        description: 'Discover the importance of quality sleep for physical and mental health. Learn about sleep cycles, common sleep disorders, and tips for better rest.',
        type: 'article',
        category: 'physical-health',
        content_url: 'https://www.sleepfoundation.org/how-sleep-works',
        author: 'Sleep Foundation',
        duration: 12,
        tags: ['sleep', 'health', 'wellness', 'rest'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Nutrition for Mental Wellness',
        description: 'Explore how nutrition affects your mood and mental health. Learn about brain-boosting foods and dietary patterns that support emotional well-being.',
        type: 'article',
        category: 'nutrition',
        content_url: 'https://www.health.harvard.edu/blog/nutritional-psychiatry-your-brain-on-food-201511168626',
        author: 'Harvard Health',
        duration: 18,
        tags: ['nutrition', 'mental-health', 'diet', 'wellness'],
        is_featured: true,
        is_active: true
      },
      {
        title: 'Desk Yoga: 5-Minute Stretches',
        description: 'Quick yoga stretches you can do at your desk to relieve tension, improve posture, and boost energy throughout the workday.',
        type: 'video',
        category: 'fitness',
        content_url: 'https://www.youtube.com/watch?v=tAUf7aajBWE',
        author: 'Yoga Instructor',
        duration: 5,
        tags: ['yoga', 'stretching', 'desk-exercise', 'posture'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Managing Work-Life Balance',
        description: 'Practical strategies for maintaining a healthy balance between work responsibilities and personal life. Learn to set boundaries and prioritize self-care.',
        type: 'article',
        category: 'work-life-balance',
        content_url: 'https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/work-life-balance/art-20048134',
        author: 'Mayo Clinic',
        duration: 10,
        tags: ['work-life-balance', 'productivity', 'wellness', 'self-care'],
        is_featured: true,
        is_active: true
      },
      {
        title: 'Breathing Techniques for Stress Relief',
        description: 'Learn powerful breathing exercises that can help reduce anxiety, lower stress levels, and promote relaxation in just a few minutes.',
        type: 'video',
        category: 'stress-management',
        content_url: 'https://www.youtube.com/watch?v=tybOi4hjZFQ',
        author: 'Wellness Expert',
        duration: 8,
        tags: ['breathing', 'stress-relief', 'anxiety', 'relaxation'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Building Resilience: A Practical Guide',
        description: 'Develop emotional resilience to bounce back from setbacks and challenges. This guide provides actionable strategies for building mental strength.',
        type: 'article',
        category: 'mental-health',
        content_url: 'https://www.apa.org/topics/resilience',
        author: 'American Psychological Association',
        duration: 20,
        tags: ['resilience', 'mental-health', 'coping', 'wellness'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Healthy Meal Prep for Busy Professionals',
        description: 'Simple and nutritious meal prep ideas that save time and support your health goals. Learn to prepare healthy meals even with a busy schedule.',
        type: 'article',
        category: 'nutrition',
        content_url: 'https://www.eatingwell.com/article/291143/meal-prep-recipes-for-busy-weeknights/',
        author: 'Eating Well',
        duration: 15,
        tags: ['meal-prep', 'nutrition', 'healthy-eating', 'productivity'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'The Wellness Podcast: Mental Health Matters',
        description: 'Weekly podcast featuring experts discussing mental health topics, wellness strategies, and personal growth. Episode 1: Understanding Depression.',
        type: 'podcast',
        category: 'mental-health',
        content_url: 'https://www.mentalhealth.org.uk/explore-mental-health/podcasts',
        author: 'Mental Health Foundation',
        duration: 45,
        tags: ['podcast', 'mental-health', 'depression', 'wellness'],
        is_featured: true,
        is_active: true
      },
      {
        title: 'HIIT Workout: 15-Minute Full Body',
        description: 'High-intensity interval training workout you can do anywhere. No equipment needed! Perfect for busy professionals who want to stay fit.',
        type: 'video',
        category: 'fitness',
        content_url: 'https://www.youtube.com/watch?v=ml6cT4AZdqI',
        author: 'Fitness Trainer',
        duration: 15,
        tags: ['HIIT', 'workout', 'fitness', 'exercise'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Mindfulness-Based Stress Reduction Guide',
        description: 'Complete guide to MBSR techniques proven to reduce stress and improve mental well-being. Includes exercises and practice recommendations.',
        type: 'guide',
        category: 'stress-management',
        content_url: 'https://www.mindful.org/what-is-mbsr/',
        author: 'Mindful Magazine',
        duration: 30,
        tags: ['mindfulness', 'MBSR', 'stress-management', 'meditation'],
        is_featured: true,
        is_active: true
      },
      {
        title: 'Ergonomic Workspace Setup',
        description: 'Learn how to set up your workspace to prevent pain and injury. Essential ergonomic tips for computer users and desk workers.',
        type: 'article',
        category: 'physical-health',
        content_url: 'https://www.osha.gov/ergonomics',
        author: 'OSHA',
        duration: 12,
        tags: ['ergonomics', 'workspace', 'posture', 'health'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Gratitude Journaling: A Simple Practice',
        description: 'Discover the benefits of gratitude journaling and learn simple techniques to incorporate this powerful practice into your daily routine.',
        type: 'article',
        category: 'mental-health',
        content_url: 'https://www.health.harvard.edu/healthbeat/giving-thanks-can-make-you-happier',
        author: 'Harvard Health',
        duration: 8,
        tags: ['gratitude', 'journaling', 'mental-health', 'happiness'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Healthy Snacks for Energy and Focus',
        description: 'Discover nutritious snack options that boost energy and improve focus throughout your workday. Simple recipes and ideas included.',
        type: 'article',
        category: 'nutrition',
        content_url: 'https://www.healthline.com/nutrition/healthy-snacks',
        author: 'Healthline',
        duration: 10,
        tags: ['snacks', 'nutrition', 'energy', 'focus'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Progressive Muscle Relaxation',
        description: 'Learn progressive muscle relaxation technique to reduce physical tension and promote deep relaxation. Perfect for stress relief.',
        type: 'video',
        category: 'stress-management',
        content_url: 'https://www.youtube.com/watch?v=1nZEdqcGVzo',
        author: 'Relaxation Therapist',
        duration: 20,
        tags: ['relaxation', 'stress-relief', 'muscle-relaxation', 'wellness'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Setting Healthy Boundaries at Work',
        description: 'Learn to set and maintain healthy boundaries in the workplace to protect your mental health and prevent burnout.',
        type: 'article',
        category: 'work-life-balance',
        content_url: 'https://www.verywellmind.com/how-to-set-healthy-boundaries-3146172',
        author: 'Verywell Mind',
        duration: 12,
        tags: ['boundaries', 'work-life-balance', 'burnout', 'wellness'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Understanding Depression: Signs and Support',
        description: 'Comprehensive guide to understanding depression, recognizing symptoms, and finding support. Includes resources for help.',
        type: 'article',
        category: 'mental-health',
        content_url: 'https://www.nimh.nih.gov/health/topics/depression',
        author: 'NIMH',
        duration: 15,
        tags: ['depression', 'mental-health', 'support', 'wellness'],
        is_featured: true,
        is_active: true
      },
      {
        title: 'Quick Energy Boost: 5-Minute Workout',
        description: 'Short, energizing workout to boost your energy levels during the day. Perfect for a midday break or when you need a pick-me-up.',
        type: 'video',
        category: 'fitness',
        content_url: 'https://www.youtube.com/watch?v=UItWltVZZmE',
        author: 'Fitness Coach',
        duration: 5,
        tags: ['workout', 'energy', 'fitness', 'quick-exercise'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Hydration and Health: Why Water Matters',
        description: 'Learn about the importance of proper hydration for physical and mental performance. Tips for staying hydrated throughout the day.',
        type: 'article',
        category: 'physical-health',
        content_url: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256',
        author: 'Mayo Clinic',
        duration: 8,
        tags: ['hydration', 'water', 'health', 'wellness'],
        is_featured: false,
        is_active: true
      },
      {
        title: 'Wellness Assessment Tool',
        description: 'Interactive tool to assess your current wellness levels across multiple dimensions. Get personalized recommendations for improvement.',
        type: 'tool',
        category: 'general',
        content_url: 'https://www.mentalhealth.org.uk/explore-mental-health/wellness-tool',
        author: 'Mental Health Foundation',
        duration: 10,
        tags: ['assessment', 'wellness', 'tool', 'self-evaluation'],
        is_featured: true,
        is_active: true
      }
    ];

    // Get admin user for created_by field
    const adminUserForResources = await User.findOne({ role: 'admin' });
    const createdByForResources = adminUserForResources ? adminUserForResources._id : null;

    for (const resource of resources) {
      const existing = await Resource.findOne({ title: resource.title });
      if (!existing) {
        await Resource.create({
          ...resource,
          created_by: createdByForResources
        });
        console.log(`✅ Created resource: ${resource.title}`);
      }
    }

    // Seed Sample Rewards - Expanded variety of rewards
    const rewards = [
      {
        title: '☕ Free Coffee Voucher',
        description: 'Enjoy a free premium coffee at the company cafe. Perfect for your morning boost!',
        points_required: 100,
        reward_type: 'gift-card',
        value: '$5 Coffee Voucher',
        stock_quantity: 50,
        is_active: true
      },
      {
        title: '🍪 Snack Pack Voucher',
        description: 'Get a free healthy snack pack from the company vending machine. Choose from our selection!',
        points_required: 150,
        reward_type: 'gift-card',
        value: '$8 Snack Pack',
        stock_quantity: 40,
        is_active: true
      },
      {
        title: '🍕 Lunch Voucher',
        description: 'Get a free lunch at the company cafeteria. Choose from our delicious menu!',
        points_required: 200,
        reward_type: 'gift-card',
        value: '$15 Lunch Voucher',
        stock_quantity: 30,
        is_active: true
      },
      {
        title: '🎨 Custom Desktop Wallpaper',
        description: 'Get a personalized wellness-themed desktop wallpaper designed just for you!',
        points_required: 250,
        reward_type: 'badge',
        value: 'Custom Wallpaper',
        stock_quantity: -1,
        is_active: true
      },
      {
        title: '📚 Free E-Book: Wellness Guide',
        description: 'Download our exclusive wellness e-book with tips, exercises, and strategies for better health.',
        points_required: 300,
        reward_type: 'prize',
        value: 'E-Book Download',
        stock_quantity: -1,
        is_active: true
      },
      {
        title: '🏆 Wellness Champion Badge',
        description: 'Exclusive digital badge recognizing your commitment to wellness. Display it proudly!',
        points_required: 500,
        reward_type: 'badge',
        value: 'Digital Badge',
        stock_quantity: -1,
        is_active: true
      },
      {
        title: '🎁 $25 Amazon Gift Card',
        description: 'Redeem for anything on Amazon. Perfect for treating yourself!',
        points_required: 500,
        reward_type: 'gift-card',
        value: '$25 Gift Card',
        stock_quantity: 20,
        is_active: true
      },
      {
        title: '🎬 Movie Ticket Voucher',
        description: 'Enjoy a night out with a free movie ticket. Perfect for relaxation and entertainment!',
        points_required: 600,
        reward_type: 'gift-card',
        value: '$12 Movie Ticket',
        stock_quantity: 25,
        is_active: true
      },
      {
        title: '🏖️ Half Day Off',
        description: 'Take a half day off with pay. Perfect for a long weekend or personal time!',
        points_required: 750,
        reward_type: 'time-off',
        value: '4 Hours Paid Time Off',
        stock_quantity: 15,
        is_active: true
      },
      {
        title: '🧘 Free Yoga Class Pass',
        description: 'Attend a free yoga class at our wellness center. Great for stress relief and flexibility!',
        points_required: 800,
        reward_type: 'prize',
        value: 'Yoga Class Pass',
        stock_quantity: 20,
        is_active: true
      },
      {
        title: '⭐ Employee Recognition',
        description: 'Get featured in the company newsletter and receive public recognition for your wellness journey!',
        points_required: 1000,
        reward_type: 'recognition',
        value: 'Newsletter Feature',
        stock_quantity: 10,
        is_active: true
      },
      {
        title: '🎁 $50 Gift Card',
        description: 'Choose from Amazon, Target, or Starbucks. The choice is yours!',
        points_required: 1000,
        reward_type: 'gift-card',
        value: '$50 Gift Card',
        stock_quantity: 15,
        is_active: true
      },
      {
        title: '📱 Premium Wellness App Subscription',
        description: 'Get 3 months free subscription to a premium wellness and meditation app!',
        points_required: 1200,
        reward_type: 'prize',
        value: '3-Month App Subscription',
        stock_quantity: 30,
        is_active: true
      },
      {
        title: '🏖️ Full Day Off',
        description: 'Take a full paid day off. Use it for rest, relaxation, or personal activities!',
        points_required: 1500,
        reward_type: 'time-off',
        value: '8 Hours Paid Time Off',
        stock_quantity: 10,
        is_active: true
      },
      {
        title: '🎯 5% Discount on Health Insurance',
        description: 'Get 5% off your next health insurance premium. Save money while staying healthy!',
        points_required: 1800,
        reward_type: 'discount',
        value: '5% Insurance Discount',
        stock_quantity: -1,
        is_active: true
      },
      {
        title: '💆 Wellness Spa Package',
        description: 'Enjoy a relaxing spa treatment including massage and facial. Perfect for self-care!',
        points_required: 2000,
        reward_type: 'prize',
        value: '$100 Spa Package',
        stock_quantity: 5,
        is_active: true
      },
      {
        title: '🎁 $75 Gift Card',
        description: 'Premium gift card for your favorite store. Treat yourself to something special!',
        points_required: 2200,
        reward_type: 'gift-card',
        value: '$75 Gift Card',
        stock_quantity: 12,
        is_active: true
      },
      {
        title: '🎯 10% Discount on Health Insurance',
        description: 'Get 10% off your next health insurance premium. Save money while staying healthy!',
        points_required: 2500,
        reward_type: 'discount',
        value: '10% Insurance Discount',
        stock_quantity: -1,
        is_active: true
      },
      {
        title: '🏅 Wellness Excellence Trophy',
        description: 'Physical trophy displayed in the office recognizing your outstanding wellness achievements!',
        points_required: 3000,
        reward_type: 'recognition',
        value: 'Physical Trophy',
        stock_quantity: 3,
        is_active: true
      },
      {
        title: '🎁 $100 Gift Card',
        description: 'Premium gift card for your favorite store. Treat yourself to something special!',
        points_required: 3000,
        reward_type: 'gift-card',
        value: '$100 Gift Card',
        stock_quantity: 8,
        is_active: true
      },
      {
        title: '✈️ Wellness Retreat Voucher',
        description: 'Get $200 off a wellness retreat or spa weekend. Perfect for a complete reset!',
        points_required: 3500,
        reward_type: 'discount',
        value: '$200 Retreat Discount',
        stock_quantity: 5,
        is_active: true
      },
      {
        title: '👑 Wellness Ambassador Title',
        description: 'Become an official Wellness Ambassador for the company. Lead wellness initiatives and inspire others!',
        points_required: 4000,
        reward_type: 'recognition',
        value: 'Ambassador Title',
        stock_quantity: 2,
        is_active: true
      },
      {
        title: '🎁 $150 Gift Card',
        description: 'Ultimate gift card for your favorite store. The perfect reward for your dedication!',
        points_required: 4000,
        reward_type: 'gift-card',
        value: '$150 Gift Card',
        stock_quantity: 5,
        is_active: true
      },
      {
        title: '🏆 Annual Wellness Champion',
        description: 'Be recognized as the Annual Wellness Champion with a special award ceremony and $500 bonus!',
        points_required: 5000,
        reward_type: 'recognition',
        value: 'Champion Award + $500',
        stock_quantity: 1,
        is_active: true
      }
    ];

    // Get admin user for created_by field
    const adminUser = await User.findOne({ role: 'admin' });
    const createdBy = adminUser ? adminUser._id : null;

    for (const reward of rewards) {
      const existing = await Reward.findOne({ title: reward.title });
      if (!existing) {
        await Reward.create({
          ...reward,
          created_by: createdBy
        });
        console.log(`✅ Created reward: ${reward.title}`);
      }
    }

    // Seed Sample Sessions (skip - requires user_id and proper schema)
    // Sessions should be created by users through the booking system
    console.log('⏭️  Skipping sessions seeding (created by users)');

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - GAD-7 Questions: ${await Question.countDocuments({ type: 'GAD-7' })}`);
    console.log(`   - PHQ-9 Questions: ${await Question.countDocuments({ type: 'PHQ-9' })}`);
    console.log(`   - Challenges: ${await Challenge.countDocuments()}`);
    console.log(`   - Resources: ${await Resource.countDocuments()}`);
    console.log(`   - Rewards: ${await Reward.countDocuments()}`);
    console.log(`   - Sessions: ${await Session.countDocuments()}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    console.error('   Stack:', error.stack);
    process.exit(1);
  }
}

// Run seed
seedDatabase();
