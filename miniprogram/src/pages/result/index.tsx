/**
 * 结果展示页 - 老傅点评与知识网络
 */
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useMemo } from 'react'
import './index.scss'

interface KnowledgePoint {
    name: string
    mastery_level: number
    is_mentioned: boolean
    is_correct: boolean
}

interface AnalysisResult {
    transcript: string
    knowledge_points: KnowledgePoint[]
    coverage_rate: number
    logic_score: number
    laofu_feedback: string
}

export default function Result() {
    const router = useRouter()

    const result: AnalysisResult = useMemo(() => {
        try {
            return JSON.parse(decodeURIComponent(router.params.data || '{}'))
        } catch {
            return {
                transcript: '',
                knowledge_points: [],
                coverage_rate: 0,
                logic_score: 0,
                laofu_feedback: '分析结果加载失败'
            }
        }
    }, [router.params.data])

    // 获取掌握度等级
    const getMasteryClass = (level: number) => {
        if (level >= 0.8) return 'high'
        if (level >= 0.5) return 'medium'
        return 'low'
    }

    // 获取掌握度文字
    const getMasteryText = (level: number) => {
        if (level >= 0.8) return '掌握'
        if (level >= 0.5) return '模糊'
        return '薄弱'
    }

    const handleBackHome = () => {
        Taro.switchTab({ url: '/pages/index/index' })
    }

    const handleRetry = () => {
        Taro.navigateBack()
    }

    return (
        <ScrollView className="result-page" scrollY>
            {/* 评分概览 */}
            <View className="score-overview">
                <View className="score-item">
                    <View className="score-circle coverage">
                        <Text className="value">{Math.round(result.coverage_rate * 100)}</Text>
                        <Text className="unit">%</Text>
                    </View>
                    <Text className="label">覆盖率</Text>
                </View>

                <View className="score-item">
                    <View className="score-circle logic">
                        <Text className="value">{Math.round(result.logic_score * 100)}</Text>
                        <Text className="unit">%</Text>
                    </View>
                    <Text className="label">逻辑得分</Text>
                </View>
            </View>

            {/* 老傅点评 */}
            <View className="feedback-card">
                <View className="card-header">
                    <Text className="avatar">👨‍🔧</Text>
                    <Text className="title">老傅点评</Text>
                </View>
                <View className="feedback-content">
                    <Text>{result.laofu_feedback}</Text>
                </View>
            </View>

            {/* 知识点网络 */}
            <View className="knowledge-card">
                <View className="card-header">
                    <Text className="icon">🧠</Text>
                    <Text className="title">知识点掌握情况</Text>
                </View>

                <View className="point-list">
                    {result.knowledge_points.map((point, index) => (
                        <View key={index} className="point-item">
                            <View className="point-info">
                                <Text className="name">{point.name}</Text>
                                <View className={`status ${getMasteryClass(point.mastery_level)}`}>
                                    {point.is_mentioned ? (
                                        point.is_correct ? '✓' : '✗'
                                    ) : '⚠'}
                                </View>
                            </View>
                            <View className="progress-bar">
                                <View
                                    className={`progress-fill ${getMasteryClass(point.mastery_level)}`}
                                    style={{ width: `${point.mastery_level * 100}%` }}
                                />
                            </View>
                            <Text className={`mastery-text ${getMasteryClass(point.mastery_level)}`}>
                                {getMasteryText(point.mastery_level)}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* 你的讲解 */}
            <View className="transcript-card">
                <View className="card-header">
                    <Text className="icon">📝</Text>
                    <Text className="title">你的讲解</Text>
                </View>
                <View className="transcript-content">
                    <Text>{result.transcript}</Text>
                </View>
            </View>

            {/* 操作按钮 */}
            <View className="actions">
                <View className="btn-secondary" onClick={handleRetry}>
                    再试一次
                </View>
                <View className="btn-primary" onClick={handleBackHome}>
                    返回首页
                </View>
            </View>
        </ScrollView>
    )
}
