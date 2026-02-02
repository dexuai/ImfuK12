/**
 * 历史记录页
 */
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import './index.scss'

interface HistoryItem {
    id: string
    topic: string
    date: string
    coverage_rate: number
    logic_score: number
}

// 模拟数据（后续接入真实API）
const MOCK_HISTORY: HistoryItem[] = [
    {
        id: '1',
        topic: '一元二次方程',
        date: '2026-02-02 14:30',
        coverage_rate: 0.85,
        logic_score: 0.78
    },
    {
        id: '2',
        topic: '三角形全等',
        date: '2026-02-01 16:20',
        coverage_rate: 0.72,
        logic_score: 0.65
    },
    {
        id: '3',
        topic: '一元一次方程',
        date: '2026-01-30 10:15',
        coverage_rate: 0.95,
        logic_score: 0.92
    }
]

export default function History() {
    const [historyList, setHistoryList] = useState<HistoryItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // 模拟加载
        setTimeout(() => {
            setHistoryList(MOCK_HISTORY)
            setLoading(false)
        }, 500)
    }, [])

    const getScoreLevel = (score: number) => {
        if (score >= 0.8) return 'high'
        if (score >= 0.5) return 'medium'
        return 'low'
    }

    return (
        <View className="history-page">
            {/* 统计卡片 */}
            <View className="stats-card">
                <View className="stat-item">
                    <Text className="value">{historyList.length}</Text>
                    <Text className="label">总学习次数</Text>
                </View>
                <View className="divider" />
                <View className="stat-item">
                    <Text className="value">
                        {historyList.length > 0
                            ? Math.round(
                                historyList.reduce((sum, item) => sum + item.coverage_rate, 0)
                                / historyList.length * 100
                            )
                            : 0}%
                    </Text>
                    <Text className="label">平均覆盖率</Text>
                </View>
            </View>

            {/* 历史列表 */}
            <View className="section-title">学习记录</View>

            {loading ? (
                <View className="loading">
                    <Text>加载中...</Text>
                </View>
            ) : historyList.length === 0 ? (
                <View className="empty">
                    <Text className="icon">📚</Text>
                    <Text className="text">还没有学习记录</Text>
                    <Text className="hint">去首页选择一个知识点开始吧</Text>
                </View>
            ) : (
                <ScrollView className="history-list" scrollY>
                    {historyList.map((item) => (
                        <View key={item.id} className="history-item">
                            <View className="item-header">
                                <Text className="topic">{item.topic}</Text>
                                <Text className="date">{item.date}</Text>
                            </View>
                            <View className="item-scores">
                                <View className="score">
                                    <Text className="label">覆盖率</Text>
                                    <Text className={`value ${getScoreLevel(item.coverage_rate)}`}>
                                        {Math.round(item.coverage_rate * 100)}%
                                    </Text>
                                </View>
                                <View className="score">
                                    <Text className="label">逻辑分</Text>
                                    <Text className={`value ${getScoreLevel(item.logic_score)}`}>
                                        {Math.round(item.logic_score * 100)}%
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            )}
        </View>
    )
}
