import { useState, useCallback, useEffect } from 'react';
import { userService, type User, type UserFilters, type MasterOption } from '../../ApiService/axios';

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const [pagesMaster, setPagesMaster] = useState<MasterOption[]>([]);
  const [departmentsMaster, setDepartmentsMaster] = useState<MasterOption[]>([]);
  const [rolesMaster, setRolesMaster] = useState<MasterOption[]>([]);
  const [companiesMaster, setCompaniesMaster] = useState<MasterOption[]>([]);

  const [filters, setFilters] = useState<UserFilters>({
    page: 0,
    pageSize: 10,
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await userService.getUsers(filters);
      setUsers(result.data);
      setTotal(result.total);
    } catch (error) {
      console.error('Error fetching users', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchMasters = useCallback(async () => {
    try {
      const [pages, depts, roles, companies] = await Promise.all([
        userService.getPageMaster(),
        userService.getDepartmentMaster(),
        userService.getRolesMaster(),
        userService.getCompaniesMaster(),
      ]);
      setPagesMaster(pages);
      setDepartmentsMaster(depts);
      setRolesMaster(roles);
      setCompaniesMaster(companies);
    } catch (error) {
      console.error('Error loading master data', error);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchMasters();
  }, [fetchMasters]);

  return {
    users,
    total,
    loading,
    filters,
    setFilters,
    refetch: fetchUsers,
    pagesMaster,
    departmentsMaster,
    rolesMaster,
    companiesMaster,
  };
};