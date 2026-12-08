package at.pcgamingfreaks.service.info;

import at.pcgamingfreaks.model.enums.MediaSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ThirdPartyInfoFactory {
	private final Map<MediaSource, ThirdPartyInfoService> providers;

	@Autowired
	public ThirdPartyInfoFactory(List<ThirdPartyInfoService> providerList) {
		providers = providerList.stream()
				.collect(Collectors.toMap(ThirdPartyInfoService::getService, provider -> provider));
	}

	public ThirdPartyInfoService getProvider(MediaSource source) {
		ThirdPartyInfoService provider = providers.get(source);
		if (provider == null) {
			throw new IllegalArgumentException("Media source not found: " + source);
		}
		return provider;
	}
}
