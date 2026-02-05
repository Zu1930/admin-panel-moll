// permission-tree-component.tsx
import { Collapse, Empty, Flex, Skeleton, Switch, Typography, message } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import api from '@shared/services/axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@shared/ui/button';
import { RightOutlined } from '@ant-design/icons';

const { Panel } = Collapse;
const { Text } = Typography;

interface ApiPermissionGroup {
  Id: string;
  GroupName: string;
  OrderId: number;
  IsAssignedToRole: boolean;
}

interface ApiPermissionModule {
  Header: { Id: string; DisplayName: string; OrderId: number };
  IsAssigned: boolean;
  PermissionGroups: ApiPermissionGroup[];
}

interface PermissionItem {
  id: string;
  label: string;
  value: boolean;
}

interface PermissionGroup {
  id: string; // Header.Id
  label: string;
  value: boolean; // вся группа включена
  children: PermissionItem[];
}

const mapPermissionsFromApi = (dataFromApi: ApiPermissionModule[]): PermissionGroup[] =>
  dataFromApi.map((m) => ({
    id: m.Header.Id,
    label: m.Header.DisplayName,
    value: m.IsAssigned,
    children:
      m.PermissionGroups?.map((g) => ({
        id: g.Id,
        label: g.GroupName,
        value: g.IsAssignedToRole,
      })) ?? [],
  }));

const cloneGroups = (src: PermissionGroup[]): PermissionGroup[] =>
  src.map((g) => ({ ...g, children: g.children.map((c) => ({ ...c })) }));

/** Собрать id для бэка: header.id (если выбрана группа или хотя бы один ребёнок) + все выбранные дети */
const collectSelectedIds = (src: PermissionGroup[]): string[] => {
  const acc: string[] = [];
  for (const g of src) {
    const childIds = g.children.filter((c) => c.value).map((c) => c.id);
    if (childIds.length > 0 || g.value) acc.push(g.id, ...childIds);
  }
  return Array.from(new Set(acc));
};

export const PermissionTree: React.FC<{ roleId: string | null }> = ({ roleId }) => {
  const qc = useQueryClient();

  // 1) загрузка
  const { data, isFetching } = useQuery({
    queryKey: ['permissions', roleId],
    enabled: !!roleId,
    queryFn: async (): Promise<PermissionGroup[]> => {
      const { data } = await api.post('/Administrator/PermissionHierarchy', {
        PermissionAdministratorRoleId: roleId,
      });
      return mapPermissionsFromApi(data.Data as ApiPermissionModule[]);
    },
  });

  // 2) локальное состояние
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [baseline, setBaseline] = useState<PermissionGroup[]>([]);
  const [activeKeys, setActiveKeys] = useState<string[]>([]); // изначально всё свернуто

  useEffect(() => {
    if (data) {
      const cloned = cloneGroups(data);
      setBaseline(cloned);
      setGroups(cloned.map((g) => ({ ...g, children: g.children.map((c) => ({ ...c })) })));
      setActiveKeys([]); // всё свернуто по умолчанию
    } else {
      setBaseline([]);
      setGroups([]);
      setActiveKeys([]);
    }
  }, [data]);

  const isDirty = useMemo(() => {
    const a = new Set(collectSelectedIds(groups));
    const b = new Set(collectSelectedIds(baseline));
    if (a.size !== b.size) return true;
    for (const id of a) if (!b.has(id)) return true;
    return false;
  }, [groups, baseline]);

  // 3) сохранение
  const { mutate: savePermissions, isPending } = useMutation({
    mutationFn: async () => {
      const payload = { Id: roleId!, PermissionGroups: collectSelectedIds(groups) };
      await api.post('/Administrator/UpdateAdministratorRole', payload);
    },
    onSuccess: async () => {
      message.success('Permissions updated');
      setBaseline(cloneGroups(groups));
      await qc.invalidateQueries({ queryKey: ['permissions', roleId] });
    },
    onError: (err: any) => message.error(err?.message ?? 'Failed to update role'),
  });

  // 4) переключатели
  const toggleGroup = (index: number) => {
    setGroups((prev) => {
      const updated = cloneGroups(prev);
      const newValue = !updated[index].value;
      updated[index].value = newValue;
      updated[index].children = updated[index].children.map((c) => ({ ...c, value: newValue }));
      return updated;
    });
  };

  const toggleChild = (gIdx: number, cIdx: number) => {
    setGroups((prev) => {
      const updated = cloneGroups(prev);
      const grp = updated[gIdx];
      grp.children[cIdx].value = !grp.children[cIdx].value;
      grp.value = grp.children.every((c) => c.value);
      return updated;
    });
  };

  if (!roleId) return <Empty description="Выберите роль в таблице слева" />;

  return (
    <div style={{ width: '100%', height: 570, overflowY: 'auto', padding: 16 }}>
      <Flex style={{ marginBottom: 12 }} justify="end" gap="small">
        <Button
          colorType="secondary"
          onClick={() => setGroups(cloneGroups(baseline))}
          disabled={!isDirty || isPending}
          title="Reset"
        />
        <Button
          onClick={() => savePermissions()}
          loading={isPending}
          disabled={!isDirty}
          title="Save"
        />
      </Flex>

      {isFetching ? (
        <Skeleton active />
      ) : groups.length === 0 ? (
        <Empty description="Нет доступных разрешений" />
      ) : (
        <Collapse
          ghost
          // прячем дефолтную стрелку; рисуем свою рядом с названием
          expandIcon={() => null}
          activeKey={activeKeys}
          onChange={(k) => setActiveKeys((k || []) as string[])}
        >
          {groups.map((group, gIdx) => {
            const hasMany = group.children.length > 1;
            const hasOne = group.children.length === 1;
            const child = hasOne ? group.children[0] : undefined;
            const isActive = activeKeys.includes(group.id);

            return (
              <Panel
                key={group.id}
                showArrow={false}
                collapsible={hasMany ? undefined : 'disabled'} // одиночные/пустые — не раскрываются
                header={
                  <Flex align="center" style={{ width: '100%' }}>
                    {/* Левая часть: название + наша стрелка */}
                    <Flex align="center" gap={8} style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        strong
                        ellipsis
                        title={group.label + (child ? ` — ${child.label}` : '')}
                        style={{ color: '#e91e63', flex: 1, minWidth: 0 }}
                      >
                        {group.label}
                        {child ? ` — ${child.label}` : ''}
                        {hasMany && (
                          <RightOutlined
                            style={{
                              fontSize: 12,
                              transition: 'transform .2s',
                              transform: isActive ? 'rotate(90deg)' : 'rotate(0deg)',
                              opacity: 0.7,
                              flexShrink: 0,
                            }}
                          />
                        )}
                      </Text>
                    </Flex>

                    {/* Правая часть: свитч */}
                    {child ? (
                      <Switch
                        size="small"
                        checked={child.value}
                        onChange={() => toggleChild(gIdx, 0)}
                      />
                    ) : (
                      <Switch checked={group.value} onChange={() => toggleGroup(gIdx)} />
                    )}
                  </Flex>
                }
              >
                {/* Тело только когда детей > 1 */}
                {hasMany && (
                  <Flex vertical>
                    {group.children.map((c, cIdx) => (
                      <Flex
                        key={c.id}
                        justify="space-between"
                        align="center"
                        style={{ padding: '8px 12px', borderBottom: '1px dotted #ccc' }}
                      >
                        <Text style={{ marginRight: 12 }}>{c.label}</Text>
                        <Switch
                          size="small"
                          checked={c.value}
                          onChange={() => toggleChild(gIdx, cIdx)}
                        />
                      </Flex>
                    ))}
                  </Flex>
                )}
              </Panel>
            );
          })}
        </Collapse>
      )}
    </div>
  );
};
