export type Paper = {id:string,title:string,originalTitle:string,authors:string|string[],date:string,source:string,url:string,type:'preprint'|'peer'|'unverified',guide?:Guide,live?:boolean,topics:string[],summary:string,finding:string,application:string,intro:string,course:string,question:string,art?:string};
export type Lead = {id:string,title:string,url:string,source:string,date:string,authors:string,topic:string,abstract:string,article?:Item};
export const topics = ['无线通信','信号处理','6G','通感一体化','智能无线系统'];
export const feature: Paper={
 id:'isac-review',title:'让无线信号，同时感知世界',originalTitle:'Integrated Sensing and Communications: Toward Dual-Functional Wireless Networks for 6G and Beyond',authors:'Fan Liu、Yuanhao Cui、Christos Masouros 等',date:'2022-06',source:'IEEE JSAC',url:'https://doi.org/10.1109/JSAC.2022.3156632',type:'peer',topics:['通感一体化','6G','无线通信'],summary:'从一束回波出发，读懂通信与感知如何共享同一个波形。',finding:'这篇综述比较了通信与感知共享频谱、硬件和波形的多种方法。共享资源能提高利用率，但通信速率与感知精度之间存在约束。具体取舍取决于波形设计、接收机以及应用场景。',application:'基站可以在传送数据的同时分析反射信号，为环境感知与定位提供信息。这些属于论文讨论的应用方向，部署效果还取决于同步、环境和组网条件。',intro:'想象你喊出一句话。朋友能听懂内容，你也可能听见墙壁的回声。无线信号同样可以承载消息，还可以用反射回来的时间和频率变化估计目标的距离与运动。',course:'在最简单的单路径模型中，接收到的回波是原信号的延时、缩放版本。信号延时 τ 后，傅里叶变换多出一个相位因子 exp(−jωτ)。比较发射信号和回波，是把课上的时移性质用到测距。',question:'一个静止目标离收发共址的基站更远时，回波的时延和频谱相位会怎样变化？',art:'radar'
};
export type Guide={title:string,summary:string,intro:string,course:string,finding:string,prereq:string,application:string,question:string}
export type Item={id:string,title:string,authors:string,date:string,source:string,url:string,type:'preprint'|'unverified',topics:string[],guide?:Guide}
export type Feed={at:number,items:Item[],stats:Record<string,number|null>,industry:{source:string,title:string,url:string,date:string}[]}
