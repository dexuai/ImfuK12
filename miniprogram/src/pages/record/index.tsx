/**
 * 录音页面 - 费曼学习法核心交互
 */
import { View, Text } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useState, useRef, useEffect } from 'react'
import { uploadAudio, freeUploadAudio } from '../../services/api'
import './index.scss'

type RecordStatus = 'idle' | 'recording' | 'paused' | 'uploading'

export default function Record() {
    const router = useRouter()
    const { topicId, topicName, mode, grade, subject, textbook } = router.params

    // 是否是自由录音模式
    const isFreeMode = mode === 'free'

    const [status, setStatus] = useState<RecordStatus>('idle')
    const [duration, setDuration] = useState(0)
    const [transcript, setTranscript] = useState('')


    const recorderManager = useRef<Taro.RecorderManager | null>(null)
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        // 初始化录音管理器
        recorderManager.current = Taro.getRecorderManager()

        recorderManager.current.onStart(() => {
            console.log('录音开始')
        })

        recorderManager.current.onStop((res) => {
            console.log('录音结束', res)
            handleRecordComplete(res.tempFilePath)
        })

        recorderManager.current.onError((err) => {
            console.error('录音错误', err)
            Taro.showToast({ title: '录音失败', icon: 'error' })
            setStatus('idle')
        })

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current)
            }
        }
    }, [])

    // 开始录音
    const startRecording = () => {
        // 请求授权
        Taro.authorize({
            scope: 'scope.record',
            success: () => {
                recorderManager.current?.start({
                    duration: 300000, // 最长5分钟
                    sampleRate: 16000,
                    numberOfChannels: 1,
                    format: 'mp3'
                })
                setStatus('recording')
                setDuration(0)

                // 开始计时
                timerRef.current = setInterval(() => {
                    setDuration(prev => prev + 1)
                }, 1000)
            },
            fail: () => {
                Taro.showModal({
                    title: '需要录音权限',
                    content: '请在设置中开启录音权限',
                    confirmText: '去设置',
                    success: (res) => {
                        if (res.confirm) {
                            Taro.openSetting()
                        }
                    }
                })
            }
        })
    }

    // 停止录音
    const stopRecording = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current)
        }
        recorderManager.current?.stop()
        setStatus('uploading')
    }

    // 录音完成处理
    const handleRecordComplete = async (filePath: string) => {
        try {
            Taro.showLoading({ title: '老傅正在听...' })

            let result
            if (isFreeMode) {
                // 自由录音模式：调用free-upload接口
                result = await freeUploadAudio(
                    filePath,
                    grade || '九年级',
                    subject || '数学',
                    textbook || '人教版'
                )
            } else {
                // 普通模式：调用upload-audio接口
                result = await uploadAudio(filePath, topicName || '')
            }

            Taro.hideLoading()

            // 跳转到结果页
            Taro.navigateTo({
                url: `/pages/result/index?data=${encodeURIComponent(JSON.stringify(result))}`
            })
        } catch (error) {
            Taro.hideLoading()
            Taro.showToast({ title: '分析失败', icon: 'error' })
            setStatus('idle')
        }
    }


    // 格式化时间
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

    return (
        <View className="record-page">
            {/* 知识点标题 */}
            <View className="topic-header">
                <Text className="label">{isFreeMode ? '自由讲解模式' : '今日讲解主题'}</Text>
                <Text className="topic-name">
                    {isFreeMode
                        ? `${grade || '九年级'} · ${subject || '数学'}`
                        : decodeURIComponent(topicName || '')}
                </Text>
            </View>

            {/* 老傅提示 */}
            <View className="laofu-tip">
                <View className="avatar">👨‍🔧</View>
                <View className="bubble">
                    {status === 'idle' && (
                        <Text>
                            {isFreeMode
                                ? '嘿，随便讲个知识点给老傅听听？老傅帮你分析讲得透不透彻。'
                                : '嘿，准备好了吗？用你自己的话给老傅讲讲这个知识点，就像教一个刚学这个的同学一样。'}
                        </Text>
                    )}
                    {status === 'recording' && (
                        <Text>
                            嗯，老傅在认真听呢...别紧张，按照你的理解讲就行。
                        </Text>
                    )}
                    {status === 'uploading' && (
                        <Text>
                            {isFreeMode
                                ? '让老傅听听你讲的是什么知识点...'
                                : '让老傅分析一下你的逻辑链...'}
                        </Text>
                    )}
                </View>
            </View>

            {/* 录音控制区 */}
            <View className="record-control">
                {/* 时间显示 */}
                <View className="timer">
                    <Text className={`time ${status === 'recording' ? 'recording' : ''}`}>
                        {formatTime(duration)}
                    </Text>
                    <Text className="limit">最长 5 分钟</Text>
                </View>

                {/* 录音按钮 */}
                <View className="button-area">
                    {status === 'idle' && (
                        <View className="record-btn" onClick={startRecording}>
                            <View className="icon">🎙️</View>
                            <Text className="text">点击开始</Text>
                        </View>
                    )}

                    {status === 'recording' && (
                        <View className="record-btn recording" onClick={stopRecording}>
                            <View className="pulse" />
                            <View className="icon">⏹️</View>
                            <Text className="text">点击结束</Text>
                        </View>
                    )}

                    {status === 'uploading' && (
                        <View className="record-btn disabled">
                            <View className="icon">⏳</View>
                            <Text className="text">分析中...</Text>
                        </View>
                    )}
                </View>
            </View>

            {/* 底部提示 */}
            <View className="tips">
                <Text className="tip-item">💡 试着把概念、公式、应用场景都讲一遍</Text>
                <Text className="tip-item">💡 讲不清楚的地方，往往就是还没吃透的地方</Text>
            </View>
        </View >
    )
}
