export default defineAppConfig({
    pages: [
        'pages/index/index',
        'pages/record/index',
        'pages/result/index',
        'pages/history/index'
    ],
    window: {
        backgroundTextStyle: 'dark',
        navigationBarBackgroundColor: '#1890FF',
        navigationBarTitleText: '老傅陪读',
        navigationBarTextStyle: 'white'
    },
    tabBar: {
        color: '#999999',
        selectedColor: '#1890FF',
        backgroundColor: '#ffffff',
        borderStyle: 'black',
        list: [
            {
                pagePath: 'pages/index/index',
                text: '首页',
                iconPath: 'assets/icons/home.png',
                selectedIconPath: 'assets/icons/home-active.png'
            },
            {
                pagePath: 'pages/history/index',
                text: '记录',
                iconPath: 'assets/icons/history.png',
                selectedIconPath: 'assets/icons/history-active.png'
            }
        ]
    }
})
