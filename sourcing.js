// TJ02-A procurement guide. Quantities include the spares in catalog.js.
// Product links, quotes and marketplace searches are distinct actions.
;(() => {
 const buy = globalThis.TJBuy = Object.create(null)
 globalThis.TJMarkets = q => {
   const term = encodeURIComponent(q)
   return [['淘宝','https://s.taobao.com/search?q='+term],['京东','https://search.jd.com/Search?keyword='+term+'&enc=utf-8'],['拼多多','https://mobile.yangkeduo.com/search_result.html?search_key='+term]]
 }
 const link=(title,shop,url,q,kind='商品页')=>({title,shop,url,q,kind})
 const jd=(name,id,q,kind)=>link(name,'京东','https://item.jd.com/'+id+'.html',q,kind)
 const lc=(name,id,q)=>link(name,'立创商城','https://item.szlcsc.com/'+id+'.html',q)
 const dk=(name,id,q)=>link(name,'得捷电子','https://www.digikey.cn/zh/products/detail/'+id,q)
 const cnc=(title,q)=>link(title,'嘉立创 CNC','https://www.jlc-cnc.com/cncOrder/',q,'加工页')
 const add=(id,status,note,items,ask='')=>{buy[id]={status,note,items,ask}}
 const item='商品页', quote='厂家询价', kit='配套采购', made='按图加工'
 const rfq='询价页', option='选型页'
 add('V01',item,'选二手商用整机，含原配 90 W 电源按 800 元估，京东实时成交价待核。V06 转接另留 40 元，两项合计目标 840 元，超过原主机预算 1,050 元就换店或复用现有电脑。验机查 SSD 健康、双屏扩展、双相机同采和退换期。',[
  jd('联想 M720q · i3-8100T，8 GB + 256 GB，含电源','10234948649374','二手 联想 M720q i3 8100T 8G 256G SSD 90W 整机'),
  jd('同配置比价 · 核实电源与硬盘','10113242825218','联想 ThinkCentre M720q 8100T 8+256 90W 套机'),
  link('机身尺寸、USB 与双显示输出','联想规格','https://psref.lenovo.com/syspool/Sys/PDF/ThinkCentre/ThinkCentre_M720_Tiny/ThinkCentre_M720_Tiny_Spec.html','Lenovo ThinkCentre M720 Tiny PSREF',option)
 ],'想购一台二手联想 M720q Tiny，i3-8100T、8 GB 内存、256 GB SSD，含原配 90 W 电源。请确认机器可离线使用，支持 HDMI + DP 双屏独立扩展，至少两个 USB 3.0 口能同时接工业相机，另需 USB 接控制板。请发硬盘健康截图、接口实拍、有无 BIOS 密码、是否可不装无线模块及含运费到手价，说明试机退换和保修条件。')
 add('V02',item,'选 H 版，核对附线避免重买。按原图用独立 5 V 电源接标有 DC 的接口。若用 TOUCH 接主机取电，按微雪指南核对供电方式。含侧向端子约 124 × 90 × 16 mm，依据实物孔图开面板。',[
  link('微雪 5inch HDMI LCD (H) · 5 英寸，800 × 480','微雪官方商城','https://www.waveshare.net/shop/5inch-HDMI-LCD-H.htm','微雪 5inch HDMI LCD H 800x480'),
  link('如未附带 · USB-A 转 Micro-B 1.2 m，确认屏端插口','微雪官方商城','https://www.waveshare.net/shop/USB-cable-type-A-to-micro-B-1-2m.htm','微雪 USB-A Micro-B 1.2m 数据线')
 ])
 add('V03',quote,'候选为 AOME M2 WH 消费级 DLP。主机生成条纹，保留两台 V04。单台暂留 1,500 元，未取得国内含税报价。先验样，再加工支架。测量时用内置电池，禁接 12 V。',[
  link('M2 WH · 720p，投射比 1.2，标称 0.2–4 m','AOME 官网','https://aometech.com/products/m2-wh','AOME M2 WH DLP 720P HDMI 近投 短焦 投影仪',rfq),
  link('深圳 AOME · 国内单台含税价、微信与借样','厂家联系','https://aometech.com/pages/contact-us','深圳 AOME M2 WH 便携式投影仪 单台 样机',rfq),
  link('同系列 M2 US 外贸样机 · 先核实版本','阿里国际站','https://www.alibaba.com/product-detail/EU-OEM-ODM-Certified-Mini-DLP_1601417337783.html','AOME M2 720P HDMI DLP mini projector 0.2m',option)
 ],'您好，想先试 1 台 M2 WH 消费级投影仪（官网 88 mm、8700 mAh、0.2–4 m 版本）。HDMI 输入 1280 × 720 自编灰码与 16 像素正弦条纹，不用无线。请确认能否关闭自动梯形、自动调焦、动态亮度、锐化和无线，能否用内置电池、镜头朝下连续运行 20 分钟。请锁定一次焦点，在 230、290、350 mm 用随附图案实拍，画面带尺，标出镜头轴线落点、亮区四边及偏移方向。请发原图和连续切图视频，说明视频延时、接口、出线、含电池重量、散热限制、单台含税到手价与试用退换条件。若实际批次或镜头不同，请先告知。')
 buy.V03.contact='sales@aometech.com'
 buy.V03.checks=[
  ['版本确认','标称 720p 和 0.2 m 起投不能证明全程清晰。阿里国际站同系列 M2 US 目录列 165–185 美元，与 WH 版分开核实，勿按支持 4K 解码判断画面细节。'],
  ['安装和偏移','机身约 88 mm 见方，V03 出光面离桌约 366 mm，鞍座改开窗侧夹。旧版 M2 资料列 100% 偏移，WH 版未注明。必须按实测机械对中，检查各高度覆盖和插头空间。确认可朝下连续运行，禁止用软件梯形补偿。'],
  ['光路和同步','沿光轴把投影画面转 90°，短边沿 X。每件左右各投 36 帧，分别标定后在同一工位坐标中合并，重叠区只积一次。关闭自动梯形和动态增强，锁焦、锁曝光，换图后等画面稳定再拍。检查条纹拍频、串帧及灰度失真。'],
  ['供电和验收','赛前用原配 30 W USB-C 适配器充电，测量时使用内置电池。停用 P08 原投影支路。若偏轴、清晰度、无线关闭、续航、热稳定或双机同步有一项无法通过，暂停采购。先用已知体积的平板、台阶和槽件实测，再定型。']
 ]
 add('V04',item,'首选 CS050-10UM 两台，同型号配对。核对黑白、全局快门、2448 × 2048、2/3 英寸、USB 3.0 和 C 口。UC 为彩色，GM 为网口。先试一套 V04 + V05，双路采集时核实 USB 供电和总带宽。',[
  jd('海康机器人 MV-CS050-10UM × 2','10102727234124','海康 MV-CS050-10UM 黑白 USB3.0'),
  jd('同款备选店 · MV-CS050-10UM','10235892690602','MV-CS050-10UM 黑白 全局 工业相机'),
  link('配套询价 · 相机、V05 镜头和 V07 线','创华研','https://www.chyrobot.com/product/p249/MV-CS050-10UM%20V5','MV-CS050-10UM 工业相机',rfq),
  link('备选机型 · MV-CA050-12UM，整对选购','广州玮盈','https://www.wewin888.cn/productinfo/1340021.html','MV-CA050-12UM 黑白 工业相机',rfq)
 ],'请报 2 台 MV-CS050-10UM 黑白相机、2 只 MVL-MF0828M-8MP 镜头和 3 根锁螺丝 USB 3.0 高柔线的分项含税价。请确认原始 Mono8 输出、手动锁定曝光与增益、SDK、交期、保修和试用条件，并提供带镜头、线缆的外形图。')
 add('V05',item,'每台相机配一只。核对 8 mm、2/3 英寸、C 口和锁紧螺钉。候选约 Ø35 × 40.27 mm、80.7 g，原占位偏小。先实测近端视野和四角清晰度，再加工镜头支架。',[
  jd('海康 MVL-MF0828M-8MP × 2','100236769867','海康 MVL-MF0828M-8MP 8mm C口'),
  link('同款备询 · MVL-MF0828M-8MP','创华研','https://chyrobot.com/product/p49/MVL-MF0828M-8MP','MVL-MF0828M-8MP',rfq)
 ])
 add('V06',kit,'M2 WH 官网列 HDMI，需确认实物插口和弯头方向。以下为两端标准 A 口时的高柔选项。HDMI 接光机，DP 经主动转接接屏，验证 800 × 480，若不识别可互换。预留线材 70 元及转接 40 元，品牌高柔款可能超出此预算。随动段留足弯曲半径并固定余线，屏端已有线可省。',[
  jd('毕亚兹 · 主动式 DP 公转 HDMI 母','100026235280','主动式 DP公转HDMI母 毕亚兹 转换器'),
  link('光机端 · VHA00001-2M，高柔 A 公对 A 公，2 m','L-com 中国','https://www.l-com.cn/audio-video-hdmi-high-flex-cable-2m','HDMI 2米 高柔 轻细 拖链 高清线'),
  link('屏端 · VHA00001-05M，A 公对 A 公，0.5 m','L-com 中国','https://www.l-com.cn/audio-video-hdmi-high-flex-cable-05m','HDMI A公对公 0.5米 短线')
 ])
 add('V07',item,'相机各一根，另备一根。询 1.2 m 高柔定长，目录款 3 m 需将余线固定在静止端。按该款最小弯曲半径 81.6 mm 预留，和 D07 一起核对。',[
  jd('海康 MV-ACU3-MBMs-AM-FL(EMC)-3m × 3','100411819278','海康 MV-ACU3-MBMs-AM-FL(EMC)-3m'),
  link('备选 · MV-ACU3-MBMs-AM-FL-3m','创华研','https://www.chyrobot.com/product/p250/MV-ACU3-MBMs-AM-FL-3m','海康 MV-ACU3-MBMs-AM-FL-3m 高柔 USB3.0',rfq)
 ],'配两台 MV-CA050-12UM，需 3 根 USB 3.0 Micro-B 带锁螺丝转 USB-A 高柔屏蔽线。请报 1.2 m 定长和 3 m 现版价格，确认锁孔距、线径、动态弯曲半径和拖链寿命。')
 add('V08',kit,'黑卡做可拆挡边，植绒贴在内壁，避开光路和风口。白场试拍确认四角没有暗角。',[
  jd('科朗鑫盛 KL-HK211 · A4 黑卡','100029055222','黑卡纸 A4 300g 哑光'),
  jd('米乐奇 · 黑色背胶植绒布','10162388870621','黑色植绒布 背胶 消光 1.2mm')
 ])
 add('V09',kit,'改为可自制的限流灯板。每套 4 路并联，每路用 1 只电阻串 1 颗白灯，从 J11-1 接电阻再接灯正极，负极回 J11-2。5 V、正向压降 3.6 V 时总电流约 37 mA。先测单路与总电流，整套不超过 80 mA，曝光时关灯。',[
  lc('白光 LED · XL-504UWC，C2895481 × 8',3136196,'XL-504UWC 5mm 白光 LED'),
  lc('每灯独立串联 · 150 Ω 1/4 W，C410679 × 8',401600,'150欧 1% 1/4W 直插电阻'),
  jd('乳白扩散板 · 1 mm，裁两份','10240653690438','乳白 LED 扩散板 1mm'),
  jd('直插洞洞板 · 5 × 7 cm 两片，引线另见 P14','10118836735012','2.54mm 万用洞洞板 5x7')
 ])
 add('D01',item,'42 × 42 × 39 mm，1.8°，1.5 A/相，四线双极，5 mm D 轴。询中国仓和 1 m 引线。按电机和 D06 的散热条件限流。',[
  link('17HS15-1504S1 · 42 步进电机','STEPPERONLINE','https://www.omc-stepperonline.com/nema-17-bipolar-45ncm-63-74oz-in-1-5a-42x42x39mm-4-wires-w-1m-cable-connector-17hs15-1504s1','17HS15-1504S1 42步进电机 1.5A 5mm')
 ])
 add('D02',kit,'先确认电机孔距和轴高。惰轮端按实际带面高度开长孔调张力，和 D03 夹块一起询价。',[
  jd('电机端 · 42 步进电机 L 形支架，带螺钉','10163947062765','42步进电机 L型支架 NEMA17'),
  cnc('惰轮端 · 长槽轮架和张紧螺钉','2020型材 GT2 6mm 惰轮 张紧座 调节螺丝')
 ])
 add('D03',kit,'每套含 1 m 开口带、主动轮、惰轮和两端夹块，共配两套。优先单购 20 齿内孔 5 mm 的主动轮，若选套装只用其中 20 齿轮。勿拿闭环带代替。',[
  jd('GT2 · 6 mm 宽开口带，1 m × 2','10240069221380','GT2 2GT 开口同步带 宽6mm 1米'),
  jd('主动轮 · 20 齿，5 mm 孔，6 mm 带宽 × 2','10238018797349','GT2 同步轮 20齿 内孔5mm 宽6mm',option),
  jd('惰轮 · 2GT 带轴承，确认 20 齿及 5 mm 孔 × 2','10236646429924','GT2 惰轮 20齿 5mm 孔 6mm 宽',option),
  cnc('端部夹块 · 每套两只，共 4 只','GT2 6mm 同步带 压板 固定夹 铝合金')
 ])
 add('D04',item,'每套为一条 400 mm 轨和一个 H 型长滑块。两轨同批购买，确认安装孔距，勿选短滑块或单独滑块。',[
  jd('MGN12H · 400 mm，一轨一块 × 2','10232423443977','MGN12H 400mm 导轨 含长滑块')
 ])
 add('D05',kit,'改用 NPN 开集电极，线束加上拉。每个开关的 OUT 与 V5 间接 4.7 kΩ，L 线单独绝缘悬空选遮光导通。J3/J4 的 3 脚 AUX 才与 4 脚地短接，L 不可接地。遮挡时 OUT 低、U2 后 GP2/GP4 高。断开电机先逐端实测。',[
  jd('欧姆龙 EE-SX671-WR 1M · 非 P 型，2 用 2 备','100220400969','欧姆龙 EE-SX671-WR 1M NPN 槽型光电'),
  lc('线束上拉 · 4.7 kΩ，1/4 W，C119339 × 4',120608,'4.7K 直插电阻 1/4W 1%'),
  jd('不透光挡片 · 0.3 mm 不锈钢薄片，按槽宽裁切并去毛刺','10117275154714','304不锈钢薄片 100x100 0.3mm')
 ])
 add('D06',kit,'主板 J5 接逻辑控制，电机电源接载板 VMOT。近端电解电容注意极性。确认采样电阻、唤醒和复位脚后设定相电流。先低电流试转，再带载测试散热。',[
  jd('DRV8825 载板 · 选带散热片款 × 2','10146907910427','DRV8825 紫色 步进驱动 载板 带散热片'),
  lc('VMOT 旁路 · 100 µF / 35 V，C1584261 × 2',1675076,'ULD1V101MPD1TD 100uF 35V')
 ])
 add('D07','选型搜索','目录规格为备选尺寸。先布置两根 V07 和一根 V06，按最粗线的弯曲要求选链。采用所列海康线时动态半径至少 81.6 mm，空间不足就改大半径走线或换线。确认内尺寸、安装耳、线夹及实际重量。',[
  jd('尼龙拖链 · 20 × 50，1 m，按半径选型','10241096715232','20x50 轻型 可开盖 拖链 R100 安装接头',option)
 ])
 add('P01',item,'配 T01 的 R7B 四针带锁插头。按原厂编号，1、4 为正，2、3 为负。每针上限 7.5 A，两对线等长分流，核对正反视图、整组载流与温升后才可带载。不要改成普通圆孔 DC 座。',[
  dk('Kycon KPJX-PM-4S · 四针锁紧面板座','kycon-inc/KPJX-PM-4S/9990081','Kycon KPJX-PM-4S 4针 电源 母座')
 ])
 add('P02',item,'两选一。DFR1025 的 5.1 V 档有误差，先断开用电设备，在空载和 4 A 假负载下测电压与温升，超限换可微调款。明纬备选约 99 × 97 × 36 mm，需改支架、复核散热和接地。两者均需按实际效率复核 P08 的 2 A 预算。',[
  link('首选 · DFR1025，随附散热片','DFRobot 创客商城','https://www.dfrobot.com.cn/goods-3665.html','DFRobot DFR1025 60W 可调降压'),
  link('备选 · 明纬 SD-25A-5，12 V 输入、5 V 可调','得捷电子','https://www.digikey.cn/en/products/detail/mean-well-usa-inc/SD-25A-5/7706508','明纬 SD-25A-5 12V转5V 5A')
 ])
 add('P03',item,'Pico H 用 Micro-B 数据口。选带数据芯的 USB 2.0 屏蔽线，确认上位机能识别串口。',[
  dk('CNC Tech 102-1092-BL-00050 · 0.5 m × 2','cnc-tech/102-1092-BL-00050/3064858','USB A 转 Micro USB B 数据线 0.5米')
 ])
 add('P04',item,'自保持双刀单掷，核对 30 V DC、10 A 档和面板开孔。按实际启动浪涌校核，主开关在总保险后。',[
  lc('NKK JWMW21RA1A · C3763015',4330546,'NKK JWMW21RA1A 船型开关')
 ])
 add('P05',item,'选整套 2NC。NC1 需核对实际直流分断能力和浪涌。NC2 接 J9，原 R8 仅约 0.5 mA，须向供应商确认低电流可靠性，或改用相容的微小负载触点。验证急停断开、复位后不会自动重启。',[
  jd('施耐德 XB5AS8444 · 22 mm 两常闭，自锁旋转复位','10239552663733','施耐德 XB5AS8444 急停 2常闭 整套'),
  dk('同款备选店 · XB5AS8444','schneider-electric/XB5AS8444/17178538','XB5AS8444 2NC')
 ],'请确认 XB5AS8444 整套带两路独立 NC 触点。一路切断 12 V 电机驱动分支，请提供直流负载分断曲线及浪涌限制。另一路为约 5 V / 0.5 mA 反馈，是否在触点最小可靠负载范围内？若不满足，请推荐匹配的微电流触点模块。')
 const blade=(a,n,tag='')=>dk(tag+'力特 0287'+String(a).padStart(3,'0')+'.PXCN · '+a+' A × '+n,'littelfuse-inc/0287'+String(a).padStart(3,'0')+'-PXCN/'+({2:3102552,3:3102553,4:3102554,10:2519807})[a],'力特 ATO 中号 32V '+a+'A 汽车保险丝')
 add('P06',item,'ATO 标准中号，32 V DC。总进线一只、备用两只。按线径、触点和配电路径校核，不能因电源容量变大就加大保险。',[blade(10,3)])
 add('P07',item,'电机支路一只、备用两只，装在急停 NC1 上游。与 P08 里的 3 A 同型号，合计买 5 只。',[blade(3,3)])
 add('P08',kit,'降压 2 A 一用一备，原主机 4 A 和投影 3 A 只备不接。12 V 转 5.1 V / 4 A 时，效率若为 85%，输入已达 2 A。确认降压浪涌、转换损耗、线径和熔断曲线后再定型。',[blade(4,2,'备用 · '),blade(3,2,'备用 · '),blade(2,2,'降压 · ')])
 add('P09',kit,'用 100 mA、125 V DC 的 2410 贴片熔断器。单独上传 P09 转接板 Gerber，双层 26 × 16 mm。只串在 J10 正采样线源端，12V 端接取样点，J10 端接 J10-1。另线接地。板厂预览确认孔位和焊盘后打样，装盒固定。',[
  dk('Bourns SF-2410FP010T-2 · 100 mA × 3','bourns-inc/SF-2410FP010T-2/10059264','SF-2410FP010T-2 100mA 保险丝'),
  link('P09 独立小板 · 使用下方专用 Gerber 打样','嘉立创 PCB','https://pcb.jlc.com/','PCB 双层 FR4 1.6mm 1oz 打样','加工页'),
  dk('绝缘护盒 · Hammond 1551GFLBK，核对内腔和出线孔','hammond-manufacturing/1551GFLBK/2094801','Hammond 1551GFLBK ABS 50x35 电子盒')
 ])
 add('P10',kit,'选三只独立 ATO 座和 P09 的采样小板。总线、电机和降压各一只。分线用独立绝缘端子，正负分开。每只五孔内部相通，按实际支路分配和固定，核实线径。',[
  dk('力特 FHAC0001ZXJ · 32 V / 20 A 单路线式座 × 3','littelfuse-commercial-vehicle-products/FHAC0001ZXJ/2004062','FHAC0001ZXJ ATO 中号 带盖 保险丝座'),
  dk('万可 221-415 · 五孔并线端子，正负各备 2 只','wago-corporation/221-415-VE00-1000/13549457','万可 WAGO 221-415 5孔 接线端子')
 ])
 add('P11',kit,'主机与光机均不接 12 V。主干红黑线各一色，按实测长度裁切或向电料店按米购买。分支按电流、压降和端子范围选线。电机优先用 D01 原配引线，主干不要用杜邦跳线。',[
  jd('16 AWG · 巴也 BY-GJX16R 红线 10 m','100292406218','16AWG 硅胶线 红 镀锡铜 按米'),
  jd('16 AWG · 巴也 BY-GJX16B 黑线 10 m','100292405440','16AWG 硅胶线 黑 镀锡铜 按米'),
  jd('德力西管形端子 1200P 与压线钳 · 仅适合匹配的端子台','100200887037','德力西 管形端子 压线钳 1200P'),
  jd('绝缘 · 美保固热缩管套装','100234558754','美保固 热缩管 2倍 绝缘 套装'),
 ])
 add('P12',item,'绿色瞬时常开，约 24 mm 面板孔。只接 J6 的开关触点，灯脚不接。顶盖改孔前核对尺寸和通断。',[
  dk('Adafruit 1188 · 绿色瞬时按钮 × 2','adafruit-industries-llc/1188/6817193','绿色 24mm 按钮 自复位 常开 干接点')
 ])
 add('P13',kit,'两键分别接 J7 的 1–2 和 3–2。屏幕接 J8，按 3.3 V、SCL、SDA、GND 顺序重排引线，确认 I²C 上拉电压。',[
  link('DFRobot DFR0486 · SSD1306，0.96 英寸 I²C 屏','DFRobot 创客商城','https://www.dfrobot.com.cn/goods-1374.html','DFR0486 Gravity SSD1306 OLED 0.96'),
  jd('回零和复测 · 12 mm 无灯常开自复位按钮 × 2','10071588242826','12mm 无灯 金属按钮 自复位 常开')
 ])
 add('P14',kit,'20 cm 杜邦线用作台架跳线。正式线束按实测长度压接并做应力释放。J3、J4 各增加 D05 的上拉，J5 第 3、6 位不外接。',[
  jd('母对母测试跳线 · 2.54 mm，40P，20 cm','100062494330','2.54mm 杜邦线 母对母 铜芯 40P 20cm'),
  jd('杜邦壳及端子包 · 620 只，确认单排 2P、3P、4P、6P','10161527262216','杜邦 2.54 单排 胶壳 2P 3P 4P 6P 母端子 压接套装'),
  jd('科宝隆 26 AWG 信号线 · 先核端子适用外径，线夹见 M06','10092334148895','26AWG 多股软线 硅胶线 0.15平方')
 ])
 add('M01',made,'三站中心 X 为 −135、0、+135 mm，相邻最大目标留 15 mm 净距。整板净重约 3.11 kg。请板厂先确认 480 × 400 mm 可加工范围、平面度和表面处理。孔位依安装样件确定，确认图纸后再下单。',[
  cnc('哑光铝底板 · 480 × 400 × 6 mm','6061 铝板 6mm 480 400 CNC 切割 喷砂哑光')
 ],'需加工 1 块 480 × 400 × 6 mm 铝板，表面低反光，去毛刺。请先报材料、可达到的平面度、表面处理和含运费价格。孔位以双方确认的尺寸图为准，暂不钻孔。')
 add('M02',kit,'同一欧标槽型，核实米重接近 0.47 kg/m。净长共 2.528 m，买定尺或三根一米料二选一，预留锯缝，检查四根立柱等长。',[
  jd('定尺 · 2020 欧标，400 mm × 4、464 mm × 2','10216101943644','欧标2020 铝型材 定尺 切割 轻型',rfq),
  jd('备用方案 · 金佩奇 2020 欧标，1 m × 3 自切','100315786650','欧标2020 1米 铝型材 银白')
 ])
 add('M03',made,'先确认 V03 外形、V04 安装孔、V05 长度和 D04 滑块孔距。原光心间距 188 mm，鞍座名义宽 110 mm。示意图不能直接用于 CNC，按实物补孔位图和 STEP。采用开窗侧夹，避免压盖投影通风口。',[
  cnc('轻量桥板和两个相机角座 · 按实物出图','工业相机 支架 角座 铝合金 桥板 CNC 来图定制')
 ])
 add('M04',made,'开孔前实测屏幕、电源座、开关和急停。M720q 约 179 × 183 × 37 mm，后侧立装，确认主机散热孔、线头插拔和拖链极限位置。按确认后的二维孔图或三维加工文件询价。',[
  cnc('前面板、后背板和防护罩 · 分件询价','铝合金 仪器面板 CNC 开孔 定制'),
  jd('透明防护罩 · 确认 PC 材质后按外廓和固定孔裁切','10240156104565','透明PC板 定制 切割 钻孔 防护罩',rfq)
 ])
 add('M05',kit,'角件与槽型同店确认，按连接点配套。支柱高度以实测板底净空为准。四只调平脚应使板底离桌约 10 mm，复核总高。',[
  jd('欧标 2020 角码和 M5 螺丝套装','10200539748814','欧标2020 角码 M5 T型螺母 套装',option),
  jd('控制板 · M3 绝缘柱和螺母，按高度选 4 套','10233121435742','尼龙 六角柱 M3 螺母 绝缘 PCB',option),
  jd('低矮调平脚 × 4 · M6 示选，实测高度后确认底板螺纹','10232156160169','M6 调平脚 低矮 可调 脚垫 10mm',option)
 ])
 add('M06',kit,'按线束外径选护套。线夹仅整理固定段。末端装端盖，板底绝缘，确认不刮线、不限位。',[
  jd('开博尔 · 背胶理线夹','100071969832','开博尔 自粘 固线夹'),
  jd('编织护套 · 10 mm 规格示例','100421753036','黑色 阻燃 编织网管 10mm',option),
  jd('固万基 · 欧标 2020 塑料端盖','10219853319114','欧标2020 铝型材 20x20 端面堵头'),
  jd('电气安装 · 0.43 mm PC 绝缘片，确认阻燃等级','10213063007486','阻燃 绝缘片 PC 绝缘垫片 电子')
 ])
 add('T01',kit,'一台适配器加一条输入线。明纬 12 V / 11.5 A、138 W，输出是带锁 R7B 四针，必须与 P01 配套。原系统仍按 10 A 上限校核，不调高总保险。',[
  jd('明纬 GST160A12-R7B · 不含输入线','10240326943473','明纬 GST160A12-R7B 12V 11.5A'),
  link('同款备选店 · GST160A12-R7B','买电源网','https://www.maidianyuan.com/products/GST160A12-R7B','GST160A12-R7B 电源'),
  jd('国标接地电源线 · C13 品字尾，10 A，1.5 m','product/Np2M2xIbEY1J9yzHhBUgxA','国标 三芯 接地 C13 品字尾 10A 1.5米')
 ])
 add('T02',kit,'校内计量实验室可借量块。有证书的高度和点距才可作为标定输入。确认圆点直径、间距、行列、板材平面度及板厚后再订。',[
  link('宏诚 · 100 × 100 mm 玻璃圆点板','供应商网','https://www.gys.cn/qtyiqiyibiaopeifj/4680956342.html','玻璃 圆点标定板 100x100 点距 精度 证书',rfq),
  jd('高度基准 · 10 mm 单体量块示例','10236797733332','量块 0级 单块 检定证书 10mm',option),
  cnc('多高度支撑垫块 · 成组等高加工并检定','精密 等高垫块 定制 量块 检定')
 ])
 add('T03',made,'校内机加中心或 CNC 打样，先用基础体校验，再加工槽孔和曲面体。要求哑光，保留实测尺寸、参考体积及测量记录。模拟抽件不是实物检定值。',[
  cnc('基础体、槽孔组合体、连续曲面体各一件','CNC 加工 哑光 POM 试块 复杂曲面 来图定做')
 ])
 add('T04',kit,'各买一份即可。助焊笔与锡浆用途不同。使用细吸锡带返修小焊盘。',[
  jd('无铅焊锡丝 · 0.6 mm，50 g','10122107215027','无铅 焊锡丝 0.6mm 50g'),
  jd('含助焊剂 · YORK951 助焊笔','10200624017985','YORK951 免洗 助焊笔 含助焊剂'),
  dk('Chemtronics 60-1-5 · 吸锡带','chemtronics/60-1-5/306969','Chemtronics 60-1-5 吸锡带')
 ])
 add('PCB',made,'在设计资料下载 EDA 工程包，解压后只提交 TJ02-A_Gerber.zip。选双层 FR-4、100 × 76 mm、板厚 1.6 mm、1 oz，5 块。确认封装、开孔与预览后再付款。',[
  link('TJ02-A 裸板打样 · 1 用 4 备','嘉立创 PCB','https://pcb.jlc.com/','嘉立创 PCB 打样 双层 1.6mm 1oz','加工页')
 ])
 add('U1',item,'选 RP2040 原版 Pico H 预焊双排针。京东入门套餐需确认板型。裸模块、配件与套餐二选一，避免重复购买。',[
  dk('Raspberry Pi Pico H · SC0917','raspberry-pi/SC0917/16608257','树莓派 Pico H RP2040 SC0917 预焊排针'),
  jd('京东备选 · Pico H 入门套餐','10239997861724','Raspberry Pi Pico H 预焊排针')
 ])
 const lcids={C50984:51996,C20917:21629,C17313:17998,C2480:2857,C17414:18102,C17560:18248,C17408:18096,C318695:299824,C1711:2063,C2337:2712,C100114:101329}
 for (const p of globalThis.XQParts.filter(p=>p.code)){
   const title=p.code+' · '+p.model+' × '+(p.qty+p.spare)
   const q=p.model.replace('，',' ')+' '+p.name
   const url=p.code==='C133541'?'Gates-and-Inverters_Texas-Instruments_SN74LVC14ADR_Texas-Instruments-Texas-Instruments-SN74LVC14ADR_C133541':'Chip-Resistor-Surface-Mount_Uniroyal-Elec-0805W8F1003T5E_C149504'
   const order=lcids[p.code]?lc(title,lcids[p.code],q):link(title,'立创国际站','https://www.lcsc.com/product-detail/'+url+'.html',q)
   add(p.id,item,p.note+'。国内可用 '+p.code+' 在立创商城配单，按最小包装调整数量。',[order])
 }
})()

