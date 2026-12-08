package at.pcgamingfreaks.model.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import lombok.Getter;

@Getter
public enum MediaSource {
	ANILIST,
	TRAKT,
	TMDB,
	STEAM;

	@JsonCreator(mode = JsonCreator.Mode.DELEGATING)
	public static MediaSource from(String text) {
		for (MediaSource source : MediaSource.values()) {
			if (source.name().equalsIgnoreCase(text)) return source;
		}
		throw new IllegalArgumentException();
	}
}
