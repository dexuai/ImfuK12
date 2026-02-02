/**
 * 首页 - 选择配置并开始费曼学习
 */
import { View, Text, Picker } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import './index.scss'

// 年级选项
const GRADES = ['七年级', '八年级', '九年级']

// 科目选项
const SUBJECTS = ['数学', '物理', '化学', '英语', '语文']

// 教材版本
const TEXTBOOKS: Record<string, string[]> = {
    '数学': ['人教版', '北师大版', '苏教版', '沪教版'],
    '物理': ['人教版', '沪科版', '北师大版'],
    '化学': ['人教版', '沪教版'],
    '英语': ['人教版', '外研版', '译林版'],
    '语文': ['人教版', '苏教版']
}

interface TopicCategory {
    category: string
    icon: string
    topics: Array<{
        id: string
        name: string
        difficulty: number
    }>
}

// 初中数学知识点分类（MVP先做数学）
const MATH_TOPICS: Record<string, TopicCategory[]> = {
    '七年级': [
        {
            category: '代数', icon: '📐', topics: [
                { id: 'rational-num', name: '有理数', difficulty: 1 },
                { id: 'linear-eq-1', name: '一元一次方程', difficulty: 1 },
                { id: 'integer', name: '整式的加减', difficulty: 1 },
            ]
        },
        {
            category: '几何', icon: '📏', topics: [
                { id: 'line-angle', name: '直线与角', difficulty: 1 },
                { id: 'plane-figure', name: '平面图形', difficulty: 1 },
            ]
        }
    ],
    '八年级': [
        {
            category: '代数', icon: '📐', topics: [
                { id: 'fraction', name: '分式', difficulty: 2 },
                { id: 'quadratic-radical', name: '二次根式', difficulty: 2 },
                { id: 'linear-eq-2', name: '二元一次方程组', difficulty: 2 },
            ]
        },
        {
            category: '几何', icon: '📏', topics: [
                { id: 'triangle', name: '三角形', difficulty: 2 },
                { id: 'quadrilateral', name: '四边形', difficulty: 2 },
                { id: 'congruent', name: '全等三角形', difficulty: 2 },
            ]
        },
        {
            category: '函数', icon: '📈', topics: [
                { id: 'linear-function', name: '一次函数', difficulty: 2 },
                { id: 'inverse-proportion', name: '反比例函数', difficulty: 2 },
            ]
        }
    ],
    '九年级': [
        {
            category: '代数', icon: '📐', topics: [
                { id: 'quadratic-eq', name: '一元二次方程', difficulty: 3 },
                { id: 'inequality', name: '不等式与不等式组', difficulty: 2 },
            ]
        },
        {
            category: '函数', icon: '📈', topics: [
                { id: 'quadratic-function', name: '二次函数', difficulty: 3 },
            ]
        },
        {
            category: '几何', icon: '📏', topics: [
                { id: 'circle', name: '圆', difficulty: 3 },
                { id: 'similar', name: '相似三角形', difficulty: 3 },
            ]
        },
        {
            category: '统计与概率', icon: '📊', topics: [
                { id: 'statistics', name: '数据分析', difficulty: 2 },
                { id: 'probability', name: '概率初步', difficulty: 2 },
            ]
        }
    ]
}

// 用户配置存储 key
const CONFIG_KEY = 'laofu_user_config'

interface UserConfig {
    grade: number
    subject: number
    textbook: number
}

export default function Index() {
    const [config, setConfig] = useState<UserConfig>({ grade: 2, subject: 0, textbook: 0 })
    const [selectedCategory, setSelectedCategory] = useState(0)

    // 页面显示时读取配置
    useDidShow(() => {
        const saved = Taro.getStorageSync(CONFIG_KEY)
        if (saved) {
            try {
                setConfig(JSON.parse(saved))
            } catch (e) { }
        }
    })

    // 保存配置
    const saveConfig = (newConfig: UserConfig) => {
        setConfig(newConfig)
        Taro.setStorageSync(CONFIG_KEY, JSON.stringify(newConfig))
    }

    const currentGrade = GRADES[config.grade]
    const currentSubject = SUBJECTS[config.subject]
    const currentTextbooks = TEXTBOOKS[currentSubject] || ['通用版']
    const currentTextbook = currentTextbooks[config.textbook] || currentTextbooks[0]

    // 获取当前年级的知识点
    const currentTopics = MATH_TOPICS[currentGrade] || MATH_TOPICS['九年级']

    const handleTopicClick = (topic: { id: string; name: string }) => {
        Taro.navigateTo({
            url: `/pages/record/index?topicId=${topic.id}&topicName=${encodeURIComponent(topic.name)}&grade=${currentGrade}&subject=${currentSubject}&textbook=${currentTextbook}`
        })
    }

    // 自由录音模式
    const handleFreeRecord = () => {
        Taro.navigateTo({
            url: `/pages/record/index?mode=free&grade=${currentGrade}&subject=${currentSubject}&textbook=${currentTextbook}`
        })
    }

    return (
        <View className="index-page">
            {/* 头部欢迎语 */}
            <View className="header">
                <View className="avatar">👨‍🔧</View>
                <View className="welcome">
                    <Text className="greeting">嘿，我是老傅</Text>
                    <Text className="subtitle">选一个知识点，讲给我听听？</Text>
                </View>
            </View>

            {/* 用户配置区 */}
            <View className="config-section">
                <View className="config-row">
                    <Picker
                        mode="selector"
                        range={GRADES}
                        value={config.grade}
                        onChange={(e) => saveConfig({ ...config, grade: Number(e.detail.value), textbook: 0 })}
                    >
                        <View className="config-item">
                            <Text className="label">年级</Text>
                            <Text className="value">{currentGrade} ▼</Text>
                        </View>
                    </Picker>

                    <Picker
                        mode="selector"
                        range={SUBJECTS}
                        value={config.subject}
                        onChange={(e) => saveConfig({ ...config, subject: Number(e.detail.value), textbook: 0 })}
                    >
                        <View className="config-item">
                            <Text className="label">科目</Text>
                            <Text className="value">{currentSubject} ▼</Text>
                        </View>
                    </Picker>

                    <Picker
                        mode="selector"
                        range={currentTextbooks}
                        value={config.textbook}
                        onChange={(e) => saveConfig({ ...config, textbook: Number(e.detail.value) })}
                    >
                        <View className="config-item">
                            <Text className="label">教材</Text>
                            <Text className="value">{currentTextbook} ▼</Text>
                        </View>
                    </Picker>
                </View>
            </View>

            {/* 自由录音入口 */}
            <View className="free-record-card" onClick={handleFreeRecord}>
                <View className="free-icon">🎙️</View>
                <View className="free-content">
                    <Text className="free-title">自由讲解</Text>
                    <Text className="free-desc">随便讲个知识点，老傅帮你分析</Text>
                </View>
                <View className="arrow">→</View>
            </View>

            {/* 分类选择 */}
            <View className="section-title">
                <Text>或者，选一个知识点：</Text>
            </View>
            <View className="category-tabs">
                {currentTopics.map((cat, index) => (
                    <View
                        key={cat.category}
                        className={`tab ${selectedCategory === index ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(index)}
                    >
                        <Text className="icon">{cat.icon}</Text>
                        <Text className="name">{cat.category}</Text>
                    </View>
                ))}
            </View>

            {/* 知识点列表 */}
            <View className="topic-list">
                {currentTopics[selectedCategory]?.topics.map((topic) => (
                    <View
                        key={topic.id}
                        className="topic-card"
                        onClick={() => handleTopicClick(topic)}
                    >
                        <View className="topic-info">
                            <Text className="topic-name">{topic.name}</Text>
                            <View className="difficulty">
                                {Array(topic.difficulty).fill('⭐').join('')}
                            </View>
                        </View>
                        <View className="arrow">→</View>
                    </View>
                ))}
            </View>

            {/* 底部提示 */}
            <View className="tip-card">
                <Text className="tip-icon">💡</Text>
                <Text className="tip-text">
                    费曼学习法：用自己的话讲出来，才是真正理解了
                </Text>
            </View>
        </View>
    )
}
