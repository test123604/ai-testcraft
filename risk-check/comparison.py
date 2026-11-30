"""Formal/shadow comparisons, shared by the page and exported report."""
import html
import json
from evidence import cell, strict_equal


def display(value):
    if value['state'] == 'missing':
        return '字段缺失'
    if value['state'] == 'unknown':
        return '未知（证据不足）'
    v=value['value']
    kind='null' if v is None else '布尔' if isinstance(v,bool) else '字符串' if isinstance(v,str) else '数字' if isinstance(v,(int,float)) else 'JSON'
    return json.dumps(v,ensure_ascii=False)+'（'+kind+'）'


def comparisons(result):
    formal=result.get('selected')
    if not formal:
        return []
    groups=[]
    for shadow in result.get('shadows',[]):
        if shadow.get('formal_run_id') != formal.get('formal_run_id'):
            continue
        rows=[]
        for key,label in [('run_id','执行标识'),('started_at','执行时间'),('package','策略包'),
                          ('version','策略版本'),('status','执行状态'),('decision','决策'),
                          ('period','履约保证金系数 period'),('level','等级 level'),('deposit','押金输出 deposit')]:
            a,b=cell(formal,'formal_'+key),cell(shadow,'shadow_'+key)
            left,right=display(a),display(b)
            if key in ('run_id','started_at'):
                state,note='info','各自记录'
            elif a['state']!='value' or b['state']!='value':
                state,note='unknown','待确认'
            elif key=='status':
                state,note='info','按各自环境的状态定义核对'
            else:
                same=strict_equal(a['value'],b['value'])
                state,note=('same','相同') if same else ('diff','有差异')
            rows.append({'field':key,'label':label,'formal':left,'shadow':right,'state':state,'note':note})
        for left_key,right_key,label,flag in [('formal_run_id','main_run_id','主执行关联',None),
                  ('formal_result_id','main_result_id','主结果关联','result_link_matches'),
                  ('formal_trace_id','main_trace_id','主 trace 关联','trace_link_matches')]:
            a,b=formal.get(left_key),shadow.get(right_key)
            matched=(a==b) if a and b else shadow.get(flag) if flag and left_key not in formal and right_key not in shadow else None
            rows.append({'field':right_key,'label':label,'formal':a or '未提供',
                         'shadow':b or ('已提供一致标记' if matched is True else '未提供'),
                         'state':'same' if matched is True else 'diff' if matched is False else 'unknown',
                         'note':'关联一致' if matched is True else '关联不一致' if matched is False else '待确认'})
        groups.append({'shadow_run_id':shadow['shadow_run_id'],'rows':rows,
                       'differences':[r['label'] for r in rows if r['state']=='diff']})
    return groups


def comparison_html(result):
    if not result.get('shadows_loaded'):
        return ''
    esc=lambda x:html.escape(str(x))
    groups=comparisons(result)
    parts=['<section class="shadow-comparison"><h2>正式 / 陪跑对比</h2>']
    assessment=result.get('shadow_assessment')
    if assessment:
        parts.append('<p>'+esc(assessment['title'])+'。'+esc(assessment['note'])+'</p>')
    elif not result.get('selected'):
        parts.append('<p>请先选择正式执行，再查看对应陪跑。</p>')
    elif not groups:
        parts.append('<p>当前证据未提供关联陪跑；不影响正式策略查看。</p>')
    for group in groups:
        parts.append('<h3>陪跑：'+esc(group['shadow_run_id'])+'</h3>')
        parts.append('<p>差异字段：'+esc('、'.join(group['differences']) or '未发现已知字段差异')+'。差异需结合各自策略判断，不直接判缺陷。</p>')
        parts.append('<div class="table-wrap"><table><thead><tr><th>字段</th><th>正式</th><th>陪跑</th><th>对比</th></tr></thead><tbody>')
        for row in group['rows']:
            parts.append('<tr class="compare-'+row['state']+'"><th scope="row">'+esc(row['label'])+'</th><td>'+esc(row['formal'])+'</td><td>'+esc(row['shadow'])+'</td><td>'+esc(row['note'])+'</td></tr>')
        parts.append('</tbody></table></div>')
    parts.append('</section>')
    return ''.join(parts)
