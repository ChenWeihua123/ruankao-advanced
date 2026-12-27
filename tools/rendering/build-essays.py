from pathlib import Path
import json
tables={
'trace':dict(name='表 1　试点首轮核验时的需求跟踪矩阵',rows=[
 ['编号与来源','需求与工作包','验收判据','状态'],
 ['R01 · 馆员组','同座唯一占用，1.2.2.1.1','T01 同座同时段两人提交，只能有一笔有效预约','通过'],
 ['R02 · 服务部','释放未签到座位，1.2.2.1.2','T02 设备正常，截止时刻有效签到保留座位，超时未签到才释放','通过'],
 ['R03 · 分馆','离线待核验，1.2.2.1.3','T03 网络中断不得重分配，同一记录重传只处理并通知一次','待复验']]),
'wbs':dict(name='图 1　按可交付成果分解的五层 WBS',tree=[
'1 三馆座位预约系统改造',
'1.1 项目管理成果（计划、变更与收尾记录）',
'1.2 应用软件',
'1.2.1 读者预约端',
'1.2.2 预约服务',
'1.2.2.1 座位占用控制',
'1.2.2.1.1 同座同段的唯一占用',
'1.2.2.1.2 在线签到判定与超时释放',
'1.2.2.1.3 离线待核验与补传处置',
'1.2.2.2 身份与资格校验',
'1.2.2.3 预约记录查询与消息通知',
'1.2.3 馆员工作台',
'1.3 闸机适配与基础数据迁移成果',
'1.4 联调、试点与验收报告',
'1.5 部署、培训和运维移交资料']),
'flow':dict(name='图 1　交易与查询的职责边界',code='''读者端、售票窗口、合作渠道
        ├─ 查询 → 查询服务 → 余量读模型
        └─ 锁座 → 交易服务 ↔ 支付渠道
                     │ 本地事务
                     ↓
              占用、订单、待发记录
                     │ 后台投递
                     ↓
                  事件通道
             ┌───────┼───────┐
             ↓       ↓       ↓
          余量更新   出票    通知与统计''',rows=[
 ['接口或事件','权威依据','异常处理'],
 ['查询余量','带版本和时间的读模型','陈旧时隐藏数字，标注刷新'],
 ['提交锁座','交易库中的席位状态','条件冲突拒绝，重复请求返回原结果'],
 ['支付已确认','已核实的支付结果与订单','未知先核对，重复事件幂等处理'],
 ['电子票生成','票券唯一标识与处理结果','重启后查重并接管未完成任务']]),
'rules':dict(name='表 1　到达事件时间的决策表（摘录）',rows=[
 ['条件或动作','规则 1','规则 2','规则 3','规则 4'],
 ['授权身份和受管设备均有效','是','否','是','是'],
 ['最近校时不超过八小时且时钟校验通过','是','—','否','是'],
 ['批次状态允许到达确认','是','—','—','否'],
 ['采用事件时间自动计时','是','否','否','否'],
 ['留存异常，进入复核流程','否','是','是','是']],note='“—”表示结论不依赖该项。异常记录只进入受控复核流程，不自动改变业务状态。')}
essays={}
for k in ('pm','arch','sa'):
 meta,task,abstract,*lines=Path('/workspace/scratch/essay-'+k+'.txt').read_text().strip().splitlines()
 title,topic,name,refs=meta.split('|')
 parts=[]
 for row in lines:
  if row.startswith('# '):
   label,note=row[2:].split('|')
   parts.append(dict(label=label,note=note,paragraphs=[]))
  elif row.startswith('@'):parts[-1]['paragraphs'].append(tables[row[1:]])
  else:parts[-1]['paragraphs'].append(row.strip())
 size=sum(len(t.replace(' ',''))for p in parts for t in p['paragraphs']if isinstance(t,str))
 print(k,len(abstract),size,len(parts))
 assert 280<=len(abstract)<400 and 2080<=size<=3000 and len(parts)==5
 essays[k]=dict(title=title,topic=topic,name=name,refs=refs.split(','),task=task,abstract=abstract,parts=parts,size=size)
Path('dist/data/essays.js').write_text('const modelPapers='+json.dumps(essays,ensure_ascii=False,separators=(',',':'))+';\n')
