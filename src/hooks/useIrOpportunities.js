
import { useState, useCallback } from 'react';
import { irOpportunitiesService } from '@/services/irOpportunitiesService';

export function useIrOpportunities(userId, profileId) {
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(false);

    const loadOpportunities = useCallback(async (incomes, assets) => {
        if(!userId) return;
        setLoading(true);
        try {
            // First simple list
            let opps = await irOpportunitiesService.listOpportunities(userId);
            if(opps.length === 0) {
                // If empty, detect
                opps = await irOpportunitiesService.detectOpportunities(userId, profileId, incomes, assets);
            }
            setOpportunities(opps);
        } finally {
            setLoading(false);
        }
    }, [userId, profileId]);

    const markAsReviewed = async (id) => {
        await irOpportunitiesService.markAsReviewed(id);
        setOpportunities(prev => prev.map(o => o.id === id ? {...o, status: 'reviewed'} : o));
    };

    return { opportunities, loading, loadOpportunities, markAsReviewed };
}
