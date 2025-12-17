import { useState, useCallback } from 'react';

/**
 * Custom hook for optimistic UI updates
 * Updates UI immediately, then reverts if the operation fails
 * 
 * @param initialData Initial data state
 * @returns Object with data, optimistic update function, and rollback function
 */
export function useOptimisticUpdate<T>(initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [previousData, setPreviousData] = useState<T>(initialData);

  /**
   * Perform an optimistic update
   * @param optimisticValue Value to set immediately
   * @param operation Async operation to perform
   * @param onSuccess Optional callback on success
   * @param onError Optional callback on error
   */
  const optimisticUpdate = useCallback(
    async (
      optimisticValue: T,
      operation: () => Promise<void>,
      onSuccess?: (value: T) => void,
      onError?: (error: any) => void
    ) => {
      // Save current state for potential rollback
      setPreviousData(data);

      // Apply optimistic update immediately
      setData(optimisticValue);

      try {
        // Perform the actual operation
        await operation();

        // Call success callback if provided
        if (onSuccess) {
          onSuccess(optimisticValue);
        }
      } catch (error) {
        // Rollback on error
        setData(previousData);

        // Call error callback if provided
        if (onError) {
          onError(error);
        }

        throw error;
      }
    },
    [data, previousData]
  );

  /**
   * Manually rollback to previous state
   */
  const rollback = useCallback(() => {
    setData(previousData);
  }, [previousData]);

  /**
   * Update data without optimistic behavior
   */
  const updateData = useCallback((newData: T) => {
    setData(newData);
  }, []);

  return {
    data,
    optimisticUpdate,
    rollback,
    updateData,
  };
}

/**
 * Hook for optimistic list operations (add, remove, update)
 */
export function useOptimisticList<T extends { id: string }>(initialList: T[]) {
  const [list, setList] = useState<T[]>(initialList);
  const [previousList, setPreviousList] = useState<T[]>(initialList);

  /**
   * Optimistically add an item to the list
   */
  const optimisticAdd = useCallback(
    async (
      item: T,
      operation: () => Promise<void>,
      onError?: (error: any) => void
    ) => {
      setPreviousList(list);
      setList([item, ...list]);

      try {
        await operation();
      } catch (error) {
        setList(previousList);
        if (onError) onError(error);
        throw error;
      }
    },
    [list, previousList]
  );

  /**
   * Optimistically remove an item from the list
   */
  const optimisticRemove = useCallback(
    async (
      itemId: string,
      operation: () => Promise<void>,
      onError?: (error: any) => void
    ) => {
      setPreviousList(list);
      setList(list.filter((item) => item.id !== itemId));

      try {
        await operation();
      } catch (error) {
        setList(previousList);
        if (onError) onError(error);
        throw error;
      }
    },
    [list, previousList]
  );

  /**
   * Optimistically update an item in the list
   */
  const optimisticUpdate = useCallback(
    async (
      itemId: string,
      updates: Partial<T>,
      operation: () => Promise<void>,
      onError?: (error: any) => void
    ) => {
      setPreviousList(list);
      setList(
        list.map((item) =>
          item.id === itemId ? { ...item, ...updates } : item
        )
      );

      try {
        await operation();
      } catch (error) {
        setList(previousList);
        if (onError) onError(error);
        throw error;
      }
    },
    [list, previousList]
  );

  /**
   * Update list without optimistic behavior
   */
  const updateList = useCallback((newList: T[]) => {
    setList(newList);
  }, []);

  return {
    list,
    optimisticAdd,
    optimisticRemove,
    optimisticUpdate,
    updateList,
  };
}
